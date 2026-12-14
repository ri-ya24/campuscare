
import pool from './config/db.js'

const DEMO = [
  ['Wi-Fi unavailable in computer lab', 'Internet access is unavailable on all computers in the computer lab, and students cannot access online study material.', 'IT Department', 'IT'],
  ['Computer lab internet not working', 'The internet connection in the computer laboratory is down. Students are unable to open websites or attend online classes.', 'IT Department', 'IT'],
  ['Campus Wi-Fi keeps disconnecting', 'The campus wireless network disconnects repeatedly near the academic block and interrupts online work.', 'IT Department', 'IT'],
  ['Projector not connecting', 'The classroom projector does not connect to the instructor laptop, affecting lectures.', 'IT Department', 'IT'],
  ['Computer systems are very slow', 'Several computers in the computer lab take a long time to start and frequently freeze during practical sessions.', 'IT Department', 'IT'],
  ['Student portal login issue', 'Students are unable to log in to the student portal even with the correct credentials.', 'IT Department', 'IT'],
  ['Water leakage in classroom ceiling', 'Water is dripping from the ceiling of classroom B-204 during rainfall and the floor becomes slippery.', 'Maintenance Department', 'Maintenance'],
  ['Broken ceiling fan in lecture hall', 'The ceiling fan in lecture hall 3 is not working, making the room uncomfortable during classes.', 'Maintenance Department', 'Maintenance'],
  ['Fan not working in lecture hall', 'The fan in lecture hall number 3 has stopped running and students are facing difficulty during lectures.', 'Maintenance Department', 'Maintenance'],
  ['Tube lights not working', 'Multiple tube lights in the second-floor corridor are not working and the area is poorly lit.', 'Maintenance Department', 'Maintenance'],
  ['Damaged classroom benches', 'Several benches in room C-102 are broken and need repair before the next lecture.', 'Maintenance Department', 'Maintenance'],
  ['Drinking water cooler not working', 'The drinking water cooler near the main academic block is not cooling or dispensing water.', 'Maintenance Department', 'Maintenance'],
  ['Washroom cleaning required', 'The washroom near the ground-floor classrooms has not been cleaned properly and needs urgent attention.', 'Student Welfare', 'Sanitation'],
  ['Overflowing dustbins near canteen', 'Dustbins near the canteen are overflowing and waste has been lying around since morning.', 'Student Welfare', 'Sanitation'],
  ['Unclean washroom near library', 'The washroom beside the library is unhygienic and requires proper cleaning and supplies.', 'Student Welfare', 'Sanitation'],
  ['Stray garbage behind academic block', 'Garbage has accumulated behind the academic block and is causing an unpleasant smell.', 'Student Welfare', 'Sanitation'],
  ['Library book unavailable', 'A prescribed textbook listed in the library catalogue is not available on the shelf.', 'Library Department', 'Library'],
  ['Library issue and return counter delay', 'Students have to wait a long time at the book issue counter because the process is moving very slowly.', 'Library Department', 'Library'],
  ['Library computers not working', 'The computers provided for catalogue search in the library are not turning on.', 'IT Department', 'IT'],
  ['Noise in library reading area', 'Students are talking loudly in the silent reading area and it is difficult to concentrate.', 'Library Department', 'Library'],
  ['Scholarship application status pending', 'My scholarship application status has not changed for several weeks and no update is available.', 'Administration', 'Administration'],
  ['Incorrect attendance displayed', 'Attendance for two recent lectures is marked absent even though I attended both classes.', 'Administration', 'Administration'],
  ['Delay in issuing student ID card', 'My student identity card request has been pending for a long time and I need it for campus access.', 'Administration', 'Administration'],
  ['Fee payment receipt not generated', 'The online fee payment was successful but the payment receipt has not appeared in the student portal.', 'Administration', 'Administration'],
  ['Classroom allocation confusion', 'The timetable shows two different rooms for the same lecture and students are unsure where to go.', 'Administration', 'Administration'],
  ['Need counselling support', 'A student needs confidential counselling support and guidance regarding academic stress.', 'Student Welfare', 'Student Welfare'],
  ['Drinking water quality concern', 'The water from the dispenser near the cafeteria has an unusual taste and should be checked.', 'Student Welfare', 'Student Welfare'],
  ['Emergency light not working', 'The emergency light near the staircase is not functioning and needs immediate repair for safety.', 'Maintenance Department', 'Maintenance'],
  ['Repeated internet outage in lab', 'The computer lab internet is unavailable again and students cannot complete their practical assignments.', 'IT Department', 'IT'],
  ['Repeated water leakage in B-204', 'The ceiling in classroom B-204 is leaking again during rain and water is spreading across the floor.', 'Maintenance Department', 'Maintenance'],
]

async function getDepartmentId(name) {
  const result = await pool.query(
    'SELECT id FROM departments WHERE LOWER(name) = LOWER($1)',
    [name]
  )

  if (!result.rows.length) {
    throw new Error(`Department not found: ${name}`)
  }

  return result.rows[0].id
}

async function getColumns() {
  const result = await pool.query(`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'grievances'
  `)

  return new Set(result.rows.map(row => row.column_name))
}

async function predict(description, existingGrievances) {
  const response = await fetch(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/predict`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      description,
      existingGrievances
    }),
    signal: AbortSignal.timeout(20000)
  })

  const result = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || `AI service returned ${response.status}`
    )
  }

  return result
}

async function seed() {
  const client = await pool.connect()

  let inserted = 0
  let skipped = 0

  try {
    const columns = await getColumns()

    const requiredAIColumns = [
      'ai_suggested_department_id',
      'ai_priority',
      'ai_department_confidence',
      'ai_priority_confidence',
      'ai_suggested_category',
      'ai_category_confidence',
      'ai_duplicate_matches',
      'dataset_source'
    ]

    const missing = requiredAIColumns.filter(
      column => !columns.has(column)
    )

    if (missing.length) {
      throw new Error(
        `Missing AI columns: ${missing.join(', ')}`
      )
    }

    const existingResult = await client.query(
      `SELECT id, description
       FROM grievances
       ORDER BY created_at DESC
       LIMIT 500`
    )

    const existing = existingResult.rows.map(row => ({
      id: row.id,
      description: row.description
    }))

    for (let index = 0; index < DEMO.length; index++) {
      const [
        subject,
        description,
        departmentName,
        category
      ] = DEMO[index]

      const id = `DEMO-AI-${String(index + 1).padStart(3, '0')}`

      const alreadyExists = await client.query(
        'SELECT 1 FROM grievances WHERE id = $1',
        [id]
      )

      if (alreadyExists.rowCount) {
        skipped++
        continue
      }

      // Generate prediction using the running Python AI service
      const ai = await predict(description, existing)

      const selectedDepartmentId =
        await getDepartmentId(departmentName)

      let suggestedDepartmentId = null

      if (ai.suggestedDepartment) {
        try {
          suggestedDepartmentId =
            await getDepartmentId(ai.suggestedDepartment)
        } catch {
          suggestedDepartmentId = null
        }
      }

      const insertColumns = [
        'id',
        'student_id',
        'subject',
        'category',
        'department_id',
        'description',
        'is_anonymous',
        'tracking_pin_hash',
        'status',
        'ai_suggested_department_id',
        'ai_priority',
        'ai_department_confidence',
        'ai_priority_confidence',
        'ai_suggested_category',
        'ai_category_confidence',
        'ai_duplicate_matches',
        'dataset_source'
      ]

      const values = [
        id,
        null,
        subject,
        category,
        selectedDepartmentId,
        description,
        false,
        null,
        'Pending',
        suggestedDepartmentId,
        ai.priority || null,
        Number.isFinite(Number(ai.departmentConfidence))
          ? Number(ai.departmentConfidence)
          : null,
        Number.isFinite(Number(ai.priorityConfidence))
          ? Number(ai.priorityConfidence)
          : null,
        ai.suggestedCategory || null,
        Number.isFinite(Number(ai.categoryConfidence))
          ? Number(ai.categoryConfidence)
          : null,
        JSON.stringify(ai.possibleDuplicates || []),
        'synthetic_demo'
      ]

      const placeholders = values
        .map((_, i) => `$${i + 1}`)
        .join(', ')

      await client.query('BEGIN')

      try {
        await client.query(
          `INSERT INTO grievances
          (${insertColumns.join(', ')})
          VALUES (${placeholders})`,
          values
        )

        await client.query(
          `INSERT INTO grievance_history
          (grievance_id, changed_by, actor_role, action,
           new_status, new_department_id, details)
          VALUES ($1, NULL, 'system',
          'Demo AI Grievance Seeded', 'Pending', $2, $3::jsonb)`,
          [
            id,
            selectedDepartmentId,
            JSON.stringify({
              datasetSource: 'synthetic_demo',
              aiSuggestedDepartment: ai.suggestedDepartment || null,
              aiSuggestedCategory: ai.suggestedCategory || null,
              aiPriority: ai.priority || null,
              possibleDuplicates: ai.possibleDuplicates || []
            })
          ]
        )

        await client.query('COMMIT')

      } catch (error) {
        await client.query('ROLLBACK')
        throw error
      }

      existing.push({
        id,
        description
      })

      inserted++

      console.log(
        `${id} | ${ai.priority || 'No priority'} | ` +
        `${ai.suggestedDepartment || 'No department'} | ` +
        `Duplicates: ${(ai.possibleDuplicates || []).length}`
      )
    }

    console.log('\nDemo seed completed.')
    console.log(`Inserted: ${inserted}`)
    console.log(`Skipped: ${skipped}`)
    console.log('Source: synthetic_demo')

  } finally {
    client.release()
    await pool.end()
  }
}

seed().catch(error => {
  console.error('\nDemo seed failed:', error.message)
  process.exitCode = 1
})
