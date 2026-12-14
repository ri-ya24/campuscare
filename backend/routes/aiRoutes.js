
import express from 'express'
import pool from '../config/db.js'
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/predict', async (req, res) => {
  try {
    const { description } = req.body

    if (
      !description ||
      typeof description !== 'string' ||
      description.trim().length < 12
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a detailed grievance description.',
      })
    }

    // Fetch existing grievances for duplicate detection
    const existingResult = await pool.query(`
      SELECT id, description
      FROM grievances
      ORDER BY created_at DESC
      LIMIT 200
    `)

    const existingGrievances = existingResult.rows.map(item => ({
      id: item.id,
      description: item.description,
    }))

    // Call Python AI service
    const response = await fetch(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        description: description.trim(),
        existingGrievances,
      }),
      signal: AbortSignal.timeout(15000),
    })

    const result = await response.json()

    if (!response.ok) {
      return res.status(response.status).json(result)
    }

    return res.json(result)

  } catch (error) {
    console.error('AI prediction error:', error)

    return res.status(503).json({
      success: false,
      message: 'AI service or database is currently unavailable.',
    })
  }
})


router.get('/dataset-metadata', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const response = await fetch(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/dataset-metadata`, {
      signal: AbortSignal.timeout(8000),
    })
    const result = await response.json()
    res.status(response.status).json(result)
  } catch (error) {
    res.status(503).json({ success: false, message: 'AI dataset metadata is unavailable.' })
  }
})

export default router


// Admin AI insights derived only from live PostgreSQL grievances.
router.get('/insights', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const [summary, priorities, departments, duplicates, verification, awaitingReview] = await Promise.all([
      pool.query(`SELECT COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE ai_priority = 'High')::int AS high_priority,
        COUNT(*) FILTER (WHERE ai_priority = 'Medium')::int AS medium_priority,
        COUNT(*) FILTER (WHERE ai_priority = 'Low')::int AS low_priority,
        COUNT(*) FILTER (WHERE ai_verified = TRUE)::int AS verified,
        COUNT(*) FILTER (WHERE ai_verified = FALSE AND ai_priority IS NOT NULL)::int AS awaiting_verification
        FROM grievances`),
      pool.query(`SELECT COALESCE(ai_priority, 'Unclassified') AS name, COUNT(*)::int AS value
        FROM grievances GROUP BY 1 ORDER BY value DESC`),
      pool.query(`SELECT COALESCE(d.name, 'Unassigned') AS name, COUNT(*)::int AS value
        FROM grievances g LEFT JOIN departments d ON d.id = g.ai_suggested_department_id
        GROUP BY 1 ORDER BY value DESC`),
      pool.query(`SELECT id, subject, ai_duplicate_matches FROM grievances
        WHERE jsonb_array_length(ai_duplicate_matches) > 0 ORDER BY created_at DESC LIMIT 20`),
      pool.query(`SELECT COALESCE(dataset_source, 'live') AS source, COUNT(*)::int AS count
        FROM grievances GROUP BY 1 ORDER BY 1`),
      pool.query(`SELECT g.id, g.subject, g.ai_priority AS priority,
        g.ai_suggested_category AS category, d.name AS department,
        g.ai_priority_confidence AS priority_confidence,
        g.ai_category_confidence AS category_confidence
        FROM grievances g LEFT JOIN departments d ON d.id=g.ai_suggested_department_id
        WHERE g.ai_priority IS NOT NULL AND g.ai_verified=FALSE
        ORDER BY g.created_at DESC LIMIT 50`)
    ])
    res.json({ success: true, summary: summary.rows[0], priorities: priorities.rows,
      departments: departments.rows, possibleDuplicateCases: duplicates.rows,
      dataSources: verification.rows, awaitingReview: awaitingReview.rows })
  } catch (error) {
    console.error('AI insights error:', error.message)
    res.status(500).json({ success: false, message: 'Unable to load AI insights.' })
  }
})

// Admin verification: predictions remain advisory until an administrator confirms them.
router.patch('/verify/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  const { verified, department, priority, category } = req.body || {}
  if (typeof verified !== 'boolean') return res.status(400).json({ success: false, message: 'verified must be boolean.' })
  const allowedPriorities = ['High', 'Medium', 'Low']
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const found = await client.query('SELECT * FROM grievances WHERE id = $1 FOR UPDATE', [req.params.id])
    if (!found.rows.length) {
      await client.query('ROLLBACK')
      return res.status(404).json({ success: false, message: 'Grievance not found.' })
    }
    const g = found.rows[0]
    const nextPriority = priority ?? g.ai_priority
    const nextCategory = category ?? g.ai_suggested_category
    if (priority && !allowedPriorities.includes(priority)) throw new Error('Invalid priority.')
    await client.query(`UPDATE grievances SET ai_verified=$1, ai_verified_by=$2, ai_verified_at=CASE WHEN $1 THEN NOW() ELSE NULL END,
      ai_priority=$3, ai_suggested_category=$4 WHERE id=$5`,
      [verified, req.user.id, nextPriority, nextCategory, req.params.id])
    if (verified) {
      for (const [type, predicted, confirmed] of [
        ['priority', g.ai_priority, nextPriority],
        ['category', g.ai_suggested_category, nextCategory],
      ]) {
        await client.query(`INSERT INTO ai_prediction_audit
          (grievance_id,prediction_type,predicted_value,confidence,verified_value,verified_by)
          VALUES ($1,$2,$3,$4,$5,$6)`,
          [req.params.id, type, predicted, type === 'priority' ? g.ai_priority_confidence : g.ai_category_confidence, confirmed, req.user.id])
      }
    }
    await client.query('COMMIT')
    res.json({ success: true, message: verified ? 'AI prediction verified.' : 'Verification removed.' })
  } catch (error) {
    await client.query('ROLLBACK')
    res.status(400).json({ success: false, message: error.message || 'Verification failed.' })
  } finally { client.release() }
})
