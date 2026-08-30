-- ============================================================
-- TSEC Sentinel — Supabase PostgreSQL Database Schema
-- Paste this entire file into your Supabase project's SQL Editor
-- ============================================================

-- 1. Mentors Table
CREATE TABLE IF NOT EXISTS mentors (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    branch TEXT NOT NULL,
    designation TEXT NOT NULL
);

-- 2. Students Table
CREATE TABLE IF NOT EXISTS students (
    student_id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    branch TEXT NOT NULL,
    semester INTEGER NOT NULL,
    mentor_id TEXT REFERENCES mentors(id) ON DELETE SET NULL,
    guardian_name TEXT,
    guardian_email TEXT,
    guardian_phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Monthly Attendance Records
CREATE TABLE IF NOT EXISTS attendance_records (
    id BIGSERIAL PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    month TEXT NOT NULL,
    attendance_percent NUMERIC(5, 2) NOT NULL
);

-- 4. Assessment & Test Marks Records
CREATE TABLE IF NOT EXISTS marks_records (
    id BIGSERIAL PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    test_name TEXT NOT NULL,
    marks_obtained NUMERIC(5, 2) NOT NULL,
    max_marks NUMERIC(5, 2) DEFAULT 100,
    test_date DATE
);

-- 5. KT & Backlog Attempt History
CREATE TABLE IF NOT EXISTS attempt_history (
    id BIGSERIAL PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    attempt_number INTEGER DEFAULT 1,
    status TEXT NOT NULL, -- 'Pass', 'Fail', 'Pending'
    semester INTEGER NOT NULL
);

-- 6. Fee Ledger Records
CREATE TABLE IF NOT EXISTS fee_records (
    id BIGSERIAL PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    amount_due NUMERIC(10, 2) NOT NULL,
    due_date DATE NOT NULL,
    paid_date DATE,
    days_overdue INTEGER DEFAULT 0
);

-- 7. Risk Scores (Hybrid AI Output)
CREATE TABLE IF NOT EXISTS risk_scores (
    id BIGSERIAL PRIMARY KEY,
    student_id TEXT UNIQUE NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    computed_date TIMESTAMPTZ NOT NULL,
    rule_score NUMERIC(5, 2) NOT NULL,
    ml_score NUMERIC(5, 2) NOT NULL,
    final_score NUMERIC(5, 2) NOT NULL,
    final_tier TEXT NOT NULL, -- 'Low', 'Medium', 'High', 'Critical'
    breakdown_json JSONB NOT NULL,
    previous_tier TEXT
);

-- 8. Counselling Logs & Interventions
CREATE TABLE IF NOT EXISTS counselling_logs (
    id BIGSERIAL PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    mentor_id TEXT NOT NULL,
    mentor_name TEXT,
    note TEXT NOT NULL,
    status TEXT NOT NULL, -- 'Flagged', 'Contacted', 'Scheduled', 'Resolved'
    action_plan TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Notifications Feed
CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    student_name TEXT,
    recipient_type TEXT NOT NULL, -- 'Mentor', 'Guardian'
    channel TEXT NOT NULL, -- 'Email', 'SMS'
    recipient_contact TEXT,
    message TEXT NOT NULL,
    message_hi TEXT,
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    status TEXT DEFAULT 'Delivered',
    trigger_reason TEXT
);

-- 10. Rule Configuration
CREATE TABLE IF NOT EXISTS rule_config (
    id BIGSERIAL PRIMARY KEY,
    attendance_threshold NUMERIC(5, 2) NOT NULL DEFAULT 65,
    attendance_weight NUMERIC(5, 2) NOT NULL DEFAULT 30,
    backlog_weight_per_subject NUMERIC(5, 2) NOT NULL DEFAULT 12,
    fee_overdue_days_threshold INTEGER NOT NULL DEFAULT 30,
    fee_overdue_weight NUMERIC(5, 2) NOT NULL DEFAULT 20,
    marks_decline_weight NUMERIC(5, 2) NOT NULL DEFAULT 25,
    tier_low_max NUMERIC(5, 2) NOT NULL DEFAULT 30,
    tier_medium_max NUMERIC(5, 2) NOT NULL DEFAULT 55,
    tier_high_max NUMERIC(5, 2) NOT NULL DEFAULT 75,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS) with Public Read/Write for Hackathon/Demo ease
ALTER TABLE mentors ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE marks_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempt_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE counselling_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE rule_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read-write for mentors" ON mentors FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for students" ON students FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for attendance" ON attendance_records FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for marks" ON marks_records FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for attempts" ON attempt_history FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for fees" ON fee_records FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for risk_scores" ON risk_scores FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for counselling" ON counselling_logs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for notifications" ON notifications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read-write for rules" ON rule_config FOR ALL USING (true) WITH CHECK (true);
