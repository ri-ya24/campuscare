CREATE TABLE IF NOT EXISTS departments (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO departments (name) VALUES
('Administration'),
('IT Department'),
('Maintenance Department'),
('Library Department'),
('Student Welfare')
ON CONFLICT (name) DO NOTHING;


CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('student', 'admin', 'department')),
    department_id INTEGER REFERENCES departments(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (
        (role = 'department' AND department_id IS NOT NULL)
        OR
        (role != 'department' AND department_id IS NULL)
    )
);


CREATE TABLE IF NOT EXISTS grievances (
    id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    subject VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    department_id INTEGER REFERENCES departments(id),
    description VARCHAR(2000) NOT NULL,
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    tracking_pin_hash TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'In Progress', 'Resolved')),
    admin_remarks VARCHAR(1000) DEFAULT '',
    department_remarks VARCHAR(1000) DEFAULT '',
    department_updated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS grievance_history (
    id BIGSERIAL PRIMARY KEY,
    grievance_id VARCHAR(50) NOT NULL
        REFERENCES grievances(id) ON DELETE CASCADE,
    changed_by VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    actor_role VARCHAR(20) NOT NULL,
    action VARCHAR(50) NOT NULL,
    old_status VARCHAR(20),
    new_status VARCHAR(20),
    old_department_id INTEGER REFERENCES departments(id),
    new_department_id INTEGER REFERENCES departments(id),
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE INDEX IF NOT EXISTS idx_grievances_student
    ON grievances(student_id);

CREATE INDEX IF NOT EXISTS idx_grievances_department
    ON grievances(department_id);

CREATE INDEX IF NOT EXISTS idx_grievances_status
    ON grievances(status);

CREATE INDEX IF NOT EXISTS idx_grievance_history_grievance
    ON grievance_history(grievance_id);
