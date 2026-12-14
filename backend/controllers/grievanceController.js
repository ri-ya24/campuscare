
import pool from '../config/db.js'
import crypto from 'crypto'

const validCategories = [
  'Electrical',
  'Maintenance',
  'IT / Network',
  'Sanitation',
  'Library',
  'Other',
]

function generateTrackingPin() {
  return crypto.randomInt(100000, 1000000).toString()
}

function generateGrievanceId() {
  return `CC-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
}

// Get AI recommendation without blocking grievance submission
async function getAIPrediction(description, existingGrievances = []) {
  try {
    const response = await fetch(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ description, existingGrievances }),
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      throw new Error('AI service returned an error.')
    }

    const result = await response.json()

    if (!result.success) {
      throw new Error('AI prediction failed.')
    }

    return result
  } catch (error) {
    console.error('AI prediction unavailable:', error.message)
    return null
  }
}

// Create grievance
export async function createGrievance(req, res) {
  const {
    subject,
    category,
    department,
    description,
    isAnonymous = false,
  } = req.body

  if (
    typeof subject !== 'string' ||
    typeof category !== 'string' ||
    typeof department !== 'string' ||
    typeof description !== 'string' ||
    !subject.trim() ||
    !category.trim() ||
    !department.trim() ||
    !description.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: 'All grievance fields are required.',
    })
  }

  if (
    subject.trim().length > 150 ||
    description.trim().length > 2000
  ) {
    return res.status(400).json({
      success: false,
      message: 'Subject or description exceeds the allowed length.',
    })
  }

  if (!validCategories.includes(category.trim())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid grievance category.',
    })
  }

  if (typeof isAnonymous !== 'boolean') {
    return res.status(400).json({
      success: false,
      message: 'Invalid anonymous submission value.',
    })
  }

  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Only students can submit grievances.',
    })
  }

  let client

  try {
    // Get AI recommendation
    const existingForDuplicates = await pool.query(
      `SELECT id, description FROM grievances ORDER BY created_at DESC LIMIT 500`
    )
    const aiPrediction = await getAIPrediction(
      description.trim(),
      existingForDuplicates.rows
    )

    client = await pool.connect()

    const departmentResult = await client.query(
      `SELECT id, name
       FROM departments
       WHERE LOWER(name) = LOWER($1)`,
      [department.trim()]
    )

    if (!departmentResult.rows.length) {
      return res.status(400).json({
        success: false,
        message: 'Invalid department.',
      })
    }

    const selectedDepartment = departmentResult.rows[0]
    const grievanceId = generateGrievanceId()

    const trackingPin = isAnonymous
      ? generateTrackingPin()
      : null

    const trackingPinHash = trackingPin
      ? crypto.createHash('sha256')
          .update(trackingPin)
          .digest('hex')
      : null

    // Resolve AI-suggested department ID
    let aiDepartmentId = null

    if (aiPrediction?.suggestedDepartment) {
      const aiDepartmentResult = await client.query(
        `SELECT id
         FROM departments
         WHERE LOWER(name) = LOWER($1)`,
        [aiPrediction.suggestedDepartment]
      )

      if (aiDepartmentResult.rows.length) {
        aiDepartmentId = aiDepartmentResult.rows[0].id
      }
    }

    const validPriorities = ['High', 'Medium', 'Low']

    const aiPriority = validPriorities.includes(aiPrediction?.priority)
      ? aiPrediction.priority
      : null

    const departmentConfidence =
      Number.isFinite(Number(aiPrediction?.departmentConfidence))
        ? Number(aiPrediction.departmentConfidence)
        : null

    const priorityConfidence =
      Number.isFinite(Number(aiPrediction?.priorityConfidence))
        ? Number(aiPrediction.priorityConfidence)
        : null

    await client.query('BEGIN')

    await client.query(
      `INSERT INTO grievances
       (
         id,
         student_id,
         subject,
         category,
         department_id,
         description,
         is_anonymous,
         tracking_pin_hash,
         ai_suggested_department_id,
         ai_priority,
         ai_department_confidence,
         ai_priority_confidence,
         ai_suggested_category,
         ai_category_confidence,
         ai_duplicate_matches,
         dataset_source
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15::jsonb, 'live')`,
      [
        grievanceId,
        isAnonymous ? null : req.user.id,
        subject.trim(),
        category.trim(),
        selectedDepartment.id,
        description.trim(),
        isAnonymous,
        trackingPinHash,
        aiDepartmentId,
        aiPriority,
        departmentConfidence,
        priorityConfidence,
        aiPrediction?.suggestedCategory || null,
        Number.isFinite(Number(aiPrediction?.categoryConfidence))
          ? Number(aiPrediction.categoryConfidence) : null,
        JSON.stringify(aiPrediction?.possibleDuplicates || []),
      ]
    )

    await client.query(
      `INSERT INTO grievance_history
       (
         grievance_id,
         changed_by,
         actor_role,
         action,
         new_status,
         new_department_id,
         details
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        grievanceId,
        isAnonymous ? null : req.user.id,
        isAnonymous ? 'anonymous' : 'student',
        'Grievance Created',
        'Pending',
        selectedDepartment.id,
        JSON.stringify({
          aiSuggestedDepartment: aiPrediction?.suggestedDepartment || null,
          aiPriority,
          possibleDuplicateCount: aiPrediction?.duplicateCount || 0,
        }),
      ]
    )

    await client.query('COMMIT')

    return res.status(201).json({
      success: true,
      message: 'Grievance submitted successfully.',
      grievance: {
        id: grievanceId,
        subject: subject.trim(),
        category: category.trim(),
        department: selectedDepartment.name,
        description: description.trim(),
        isAnonymous,
        trackingPin,
        status: 'Pending',
        aiSuggestedDepartment: aiPrediction?.suggestedDepartment || null,
        aiPriority,
        aiDepartmentConfidence: departmentConfidence,
        aiPriorityConfidence: priorityConfidence,
      },
      trackingPin,
    })
  } catch (error) {
    console.error('Create grievance error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to submit grievance.',
    })
  } finally {
    client?.release()
  }
}

// Get student grievances
export async function getMyGrievances(req, res) {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Only students can view their grievances.',
    })
  }

  try {
    const result = await pool.query(
      `SELECT
         g.id,
         g.subject,
         g.category,
         d.name AS department,
         ad.name AS "aiSuggestedDepartment",
         g.ai_priority AS "aiPriority",
         g.ai_department_confidence AS "aiDepartmentConfidence",
         g.ai_priority_confidence AS "aiPriorityConfidence",
         g.description,
         g.status,
         g.is_anonymous AS "isAnonymous",
         g.admin_remarks AS "adminRemarks",
         g.department_remarks AS "departmentRemarks",
         g.created_at AS "createdAt",
         g.updated_at AS "updatedAt"
       FROM grievances g
       LEFT JOIN departments d ON g.department_id = d.id
       LEFT JOIN departments ad ON g.ai_suggested_department_id = ad.id
       WHERE g.student_id = $1
       ORDER BY g.created_at DESC`,
      [req.user.id]
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      grievances: result.rows,
    })
  } catch (error) {
    console.error('Get student grievances error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch grievances.',
    })
  }
}

// Track anonymous grievance
export async function trackAnonymousGrievance(req, res) {
  const { id, trackingPin } = req.body

  if (
    typeof id !== 'string' ||
    typeof trackingPin !== 'string' ||
    !id.trim() ||
    !/^\d{6}$/.test(trackingPin)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Valid grievance ID and 6-digit tracking PIN are required.',
    })
  }

  try {
    const pinHash = crypto
      .createHash('sha256')
      .update(trackingPin)
      .digest('hex')

    const result = await pool.query(
      `SELECT
         g.id,
         g.subject,
         g.category,
         d.name AS department,
         ad.name AS "aiSuggestedDepartment",
         g.ai_priority AS "aiPriority",
         g.ai_department_confidence AS "aiDepartmentConfidence",
         g.ai_priority_confidence AS "aiPriorityConfidence",
         g.status,
         g.admin_remarks AS "adminRemarks",
         g.department_remarks AS "departmentRemarks",
         g.created_at AS "createdAt",
         g.updated_at AS "updatedAt"
       FROM grievances g
       LEFT JOIN departments d ON g.department_id = d.id
       LEFT JOIN departments ad ON g.ai_suggested_department_id = ad.id
       WHERE g.id = $1
         AND g.is_anonymous = TRUE
         AND g.tracking_pin_hash = $2`,
      [id.trim(), pinHash]
    )

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Invalid grievance ID or tracking PIN.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Anonymous grievance found.',
      grievance: result.rows[0],
    })
  } catch (error) {
    console.error('Anonymous tracking error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to track grievance.',
    })
  }
}

// Get all grievances (Admin)
export async function getAllGrievances(req, res) {
  try {
    const result = await pool.query(
      `SELECT
         g.id,
         g.subject,
         g.category,
         d.name AS department,
         ad.name AS "aiSuggestedDepartment",
         g.ai_priority AS "aiPriority",
         g.ai_department_confidence AS "aiDepartmentConfidence",
         g.ai_priority_confidence AS "aiPriorityConfidence",
         g.description,
         g.status,
         g.is_anonymous AS "isAnonymous",
         g.admin_remarks AS "adminRemarks",
         g.department_remarks AS "departmentRemarks",
         g.created_at AS "createdAt",
         g.updated_at AS "updatedAt"
       FROM grievances g
       LEFT JOIN departments d ON g.department_id = d.id
       LEFT JOIN departments ad ON g.ai_suggested_department_id = ad.id
       ORDER BY g.created_at DESC`
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      grievances: result.rows,
    })
  } catch (error) {
    console.error('Get all grievances error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch grievances.',
    })
  }
}

// Update grievance (Admin)
export async function updateGrievance(req, res) {
  const { id } = req.params
  const { department, status, adminRemarks } = req.body

  const validStatuses = ['Pending', 'In Progress', 'Resolved']

  if (
    (department !== undefined &&
      (typeof department !== 'string' || !department.trim())) ||
    (status !== undefined && !validStatuses.includes(status)) ||
    (adminRemarks !== undefined &&
      (typeof adminRemarks !== 'string' || adminRemarks.length > 1000))
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid grievance update details.',
    })
  }

  if (
    department === undefined &&
    status === undefined &&
    adminRemarks === undefined
  ) {
    return res.status(400).json({
      success: false,
      message: 'At least one field is required for update.',
    })
  }

  let client

  try {
    client = await pool.connect()
    await client.query('BEGIN')

    const existingResult = await client.query(
      `SELECT * FROM grievances WHERE id = $1 FOR UPDATE`,
      [id]
    )

    if (!existingResult.rows.length) {
      await client.query('ROLLBACK')

      return res.status(404).json({
        success: false,
        message: 'Grievance not found.',
      })
    }

    const existing = existingResult.rows[0]

    let departmentId = existing.department_id
    let departmentChanged = false

    if (department !== undefined) {
      const departmentResult = await client.query(
        `SELECT id FROM departments
         WHERE LOWER(name) = LOWER($1)`,
        [department.trim()]
      )

      if (!departmentResult.rows.length) {
        await client.query('ROLLBACK')

        return res.status(400).json({
          success: false,
          message: 'Invalid department.',
        })
      }

      departmentId = departmentResult.rows[0].id
      departmentChanged = departmentId !== existing.department_id
    }

    const newStatus = status ?? existing.status
    const newAdminRemarks = adminRemarks ?? existing.admin_remarks

    await client.query(
      `UPDATE grievances
       SET department_id = $1,
           status = $2,
           admin_remarks = $3,
           department_remarks = CASE
             WHEN $4 THEN ''
             ELSE department_remarks
           END,
           department_updated_at = CASE
             WHEN $4 THEN NULL
             ELSE department_updated_at
           END,
           updated_at = NOW()
       WHERE id = $5`,
      [
        departmentId,
        newStatus,
        newAdminRemarks,
        departmentChanged,
        id,
      ]
    )

    await client.query(
      `INSERT INTO grievance_history
       (
         grievance_id, changed_by, actor_role,
         action, old_status, new_status,
         old_department_id, new_department_id, details
       )
       VALUES ($1, $2, 'admin', 'Admin Updated Grievance',
               $3, $4, $5, $6, $7)`,
      [
        id,
        req.user.id,
        existing.status,
        newStatus,
        existing.department_id,
        departmentId,
        JSON.stringify({
          oldAdminRemarks: existing.admin_remarks,
          newAdminRemarks,
          departmentChanged,
        }),
      ]
    )

    await client.query('COMMIT')

    const updatedResult = await client.query(
      `SELECT
         g.id,
         g.subject,
         g.category,
         d.name AS department,
         ad.name AS "aiSuggestedDepartment",
         g.ai_priority AS "aiPriority",
         g.ai_department_confidence AS "aiDepartmentConfidence",
         g.ai_priority_confidence AS "aiPriorityConfidence",
         g.status,
         g.admin_remarks AS "adminRemarks",
         g.department_remarks AS "departmentRemarks",
         g.updated_at AS "updatedAt"
       FROM grievances g
       LEFT JOIN departments d ON g.department_id = d.id
       LEFT JOIN departments ad ON g.ai_suggested_department_id = ad.id
       WHERE g.id = $1`,
      [id]
    )

    return res.status(200).json({
      success: true,
      message: 'Grievance updated successfully.',
      grievance: updatedResult.rows[0],
    })
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {})
    }

    console.error('Update grievance error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update grievance.',
    })
  } finally {
    client?.release()
  }
}

// Get department grievances
export async function getDepartmentGrievances(req, res) {
  if (req.user.role !== 'department' || !req.user.department_id) {
    return res.status(403).json({
      success: false,
      message: 'Department access denied.',
    })
  }

  try {
    const result = await pool.query(
      `SELECT
         g.id,
         g.subject,
         g.category,
         d.name AS department,
         ad.name AS "aiSuggestedDepartment",
         g.ai_priority AS "aiPriority",
         g.ai_department_confidence AS "aiDepartmentConfidence",
         g.ai_priority_confidence AS "aiPriorityConfidence",
         g.description,
         g.status,
         g.is_anonymous AS "isAnonymous",
         g.department_remarks AS "departmentRemarks",
         g.created_at AS "createdAt",
         g.updated_at AS "updatedAt"
       FROM grievances g
       JOIN departments d ON g.department_id = d.id
       LEFT JOIN departments ad ON g.ai_suggested_department_id = ad.id
       WHERE g.department_id = $1
       ORDER BY g.created_at DESC`,
      [req.user.department_id]
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      grievances: result.rows,
    })
  } catch (error) {
    console.error('Department grievances error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch department grievances.',
    })
  }
}

// Update department grievance
export async function updateDepartmentGrievance(req, res) {
  const { id } = req.params
  const { status, departmentRemarks } = req.body

  const validStatuses = ['Pending', 'In Progress', 'Resolved']

  if (
    (status !== undefined && !validStatuses.includes(status)) ||
    (departmentRemarks !== undefined &&
      (typeof departmentRemarks !== 'string' ||
       departmentRemarks.length > 1000))
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid department update details.',
    })
  }

  if (status === undefined && departmentRemarks === undefined) {
    return res.status(400).json({
      success: false,
      message: 'At least one update field is required.',
    })
  }

  let client

  try {
    client = await pool.connect()
    await client.query('BEGIN')

    const existingResult = await client.query(
      `SELECT * FROM grievances
       WHERE id = $1 AND department_id = $2
       FOR UPDATE`,
      [id, req.user.department_id]
    )

    if (!existingResult.rows.length) {
      await client.query('ROLLBACK')

      return res.status(404).json({
        success: false,
        message: 'Assigned grievance not found.',
      })
    }

    const existing = existingResult.rows[0]
    const newStatus = status ?? existing.status
    const newRemarks = departmentRemarks ?? existing.department_remarks

    await client.query(
      `UPDATE grievances
       SET status = $1,
           department_remarks = $2,
           department_updated_at = NOW(),
           updated_at = NOW()
       WHERE id = $3`,
      [newStatus, newRemarks, id]
    )

    await client.query(
      `INSERT INTO grievance_history
       (grievance_id, changed_by, actor_role, action,
        old_status, new_status, old_department_id,
        new_department_id, details)
       VALUES ($1, $2, 'department', 'Department Updated Grievance',
               $3, $4, $5, $5, $6)`,
      [
        id,
        req.user.id,
        existing.status,
        newStatus,
        existing.department_id,
        JSON.stringify({
          oldDepartmentRemarks: existing.department_remarks,
          newDepartmentRemarks: newRemarks,
        }),
      ]
    )

    await client.query('COMMIT')

    return res.status(200).json({
      success: true,
      message: 'Department response updated successfully.',
      grievance: {
        id,
        status: newStatus,
        departmentRemarks: newRemarks,
      },
    })
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {})
    }

    console.error('Department update error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update department grievance.',
    })
  } finally {
    client?.release()
  }
}
