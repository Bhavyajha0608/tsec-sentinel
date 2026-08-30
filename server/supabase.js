const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { query } = require('./db');

const ENV_PATH = path.join(__dirname, '.env');
if (fs.existsSync(ENV_PATH)) {
  dotenv.config({ path: ENV_PATH });
} else {
  dotenv.config();
}

let supabaseClient = null;

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL || '';
  const key = process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return { url: url.trim(), key: key.trim() };
}

function getSupabaseClient() {
  const { url, key } = getSupabaseConfig();
  if (!url || !key) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(url, key);
  }
  return supabaseClient;
}

function updateSupabaseConfig(url, key) {
  let envContent = '';
  if (fs.existsSync(ENV_PATH)) {
    envContent = fs.readFileSync(ENV_PATH, 'utf8');
  }

  const lines = envContent.split(/\r?\n/).filter(line => !line.startsWith('SUPABASE_URL=') && !line.startsWith('SUPABASE_KEY='));
  lines.push(`SUPABASE_URL=${url.trim()}`);
  lines.push(`SUPABASE_KEY=${key.trim()}`);

  fs.writeFileSync(ENV_PATH, lines.join('\n'), 'utf8');
  process.env.SUPABASE_URL = url.trim();
  process.env.SUPABASE_KEY = key.trim();
  supabaseClient = createClient(url.trim(), key.trim());
  return { success: true };
}

async function testConnection() {
  const client = getSupabaseClient();
  if (!client) {
    return { configured: false, connected: false, message: 'Supabase credentials not configured yet.' };
  }

  try {
    const { data, error } = await client.from('mentors').select('count', { count: 'exact', head: true });
    if (error) {
      if (error.code === '42P01') {
        return {
          configured: true,
          connected: true,
          tablesCreated: false,
          message: 'Connected to Supabase, but tables have not been created yet. Please execute supabase_schema.sql in the Supabase SQL Editor.'
        };
      }
      return { configured: true, connected: false, error: error.message };
    }
    return { configured: true, connected: true, tablesCreated: true, message: 'Successfully connected to Supabase cloud PostgreSQL!' };
  } catch (err) {
    return { configured: true, connected: false, error: err.message };
  }
}

async function syncAllDataToSupabase() {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase is not configured. Please supply SUPABASE_URL and SUPABASE_KEY.');
  }

  const summary = {
    mentors: 0,
    students: 0,
    attendance: 0,
    marks: 0,
    attempts: 0,
    fees: 0,
    riskScores: 0,
    counselling: 0,
    notifications: 0,
    ruleConfig: 0
  };

  // 1. Mentors
  const mentors = query('SELECT * FROM mentors');
  if (mentors.length > 0) {
    const { error } = await client.from('mentors').upsert(mentors, { onConflict: 'id' });
    if (error) throw new Error('Mentors sync failed: ' + error.message);
    summary.mentors = mentors.length;
  }

  // 2. Students
  const students = query('SELECT * FROM students');
  if (students.length > 0) {
    const { error } = await client.from('students').upsert(students, { onConflict: 'student_id' });
    if (error) throw new Error('Students sync failed: ' + error.message);
    summary.students = students.length;
  }

  // 3. Attendance
  const attendance = query('SELECT student_id, month, attendance_percent FROM attendance_records');
  if (attendance.length > 0) {
    await client.from('attendance_records').delete().neq('id', 0);
    const { error } = await client.from('attendance_records').insert(attendance);
    if (error) throw new Error('Attendance sync failed: ' + error.message);
    summary.attendance = attendance.length;
  }

  // 4. Marks
  const marks = query('SELECT student_id, subject, test_name, marks_obtained, max_marks, test_date FROM marks_records');
  if (marks.length > 0) {
    await client.from('marks_records').delete().neq('id', 0);
    const { error } = await client.from('marks_records').insert(marks);
    if (error) throw new Error('Marks sync failed: ' + error.message);
    summary.marks = marks.length;
  }

  // 5. Attempts
  const attempts = query('SELECT student_id, subject, attempt_number, status, semester FROM attempt_history');
  if (attempts.length > 0) {
    await client.from('attempt_history').delete().neq('id', 0);
    const { error } = await client.from('attempt_history').insert(attempts);
    if (error) throw new Error('Attempts sync failed: ' + error.message);
    summary.attempts = attempts.length;
  }

  // 6. Fees
  const fees = query('SELECT student_id, amount_due, due_date, paid_date, days_overdue FROM fee_records');
  if (fees.length > 0) {
    await client.from('fee_records').delete().neq('id', 0);
    const { error } = await client.from('fee_records').insert(fees);
    if (error) throw new Error('Fees sync failed: ' + error.message);
    summary.fees = fees.length;
  }

  // 7. Risk Scores
  const riskScores = query('SELECT student_id, computed_date, rule_score, ml_score, final_score, final_tier, breakdown_json, previous_tier FROM risk_scores');
  if (riskScores.length > 0) {
    const formattedRisk = riskScores.map(r => {
      let b = {};
      try { b = JSON.parse(r.breakdown_json); } catch (e) {}
      return {
        student_id: r.student_id,
        computed_date: r.computed_date,
        rule_score: r.rule_score,
        ml_score: r.ml_score,
        final_score: r.final_score,
        final_tier: r.final_tier,
        breakdown_json: b,
        previous_tier: r.previous_tier
      };
    });
    const { error } = await client.from('risk_scores').upsert(formattedRisk, { onConflict: 'student_id' });
    if (error) throw new Error('Risk scores sync failed: ' + error.message);
    summary.riskScores = formattedRisk.length;
  }

  // 8. Counselling Logs
  const logs = query('SELECT student_id, mentor_id, mentor_name, note, status, action_plan, timestamp FROM counselling_logs');
  if (logs.length > 0) {
    await client.from('counselling_logs').delete().neq('id', 0);
    const { error } = await client.from('counselling_logs').insert(logs);
    if (error) throw new Error('Counselling logs sync failed: ' + error.message);
    summary.counselling = logs.length;
  }

  // 9. Notifications
  const notifs = query('SELECT student_id, student_name, recipient_type, channel, recipient_contact, message, message_hi, sent_at, status, trigger_reason FROM notifications');
  if (notifs.length > 0) {
    await client.from('notifications').delete().neq('id', 0);
    const { error } = await client.from('notifications').insert(notifs);
    if (error) throw new Error('Notifications sync failed: ' + error.message);
    summary.notifications = notifs.length;
  }

  // 10. Rule Config
  const rules = query('SELECT attendance_threshold, attendance_weight, backlog_weight_per_subject, fee_overdue_days_threshold, fee_overdue_weight, marks_decline_weight, tier_low_max, tier_medium_max, tier_high_max FROM rule_config');
  if (rules.length > 0) {
    const { error } = await client.from('rule_config').insert(rules);
    if (!error) summary.ruleConfig = rules.length;
  }

  return { success: true, summary, message: 'All local SQLite tables synced to Supabase successfully!' };
}

module.exports = {
  getSupabaseConfig,
  getSupabaseClient,
  updateSupabaseConfig,
  testConnection,
  syncAllDataToSupabase
};
