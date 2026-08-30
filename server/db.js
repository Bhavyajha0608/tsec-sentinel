const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DB_DIR, 'sentinel.db');

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

let dbInstance = null;
let SQL = null;
let inTransaction = false;

async function initDB() {
  if (dbInstance) return dbInstance;
  
  SQL = await initSqlJs();
  
  if (fs.existsSync(DB_PATH)) {
    const filebuffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(filebuffer);
  } else {
    dbInstance = new SQL.Database();
  }
  
  createTables();
  seedInitialData();
  saveDB();
  return dbInstance;
}

function saveDB() {
  if (!dbInstance || inTransaction) return;
  const data = dbInstance.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

function query(sql, params = []) {
  if (!dbInstance) throw new Error('Database not initialized');
  const stmt = dbInstance.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function queryOne(sql, params = []) {
  const rows = query(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

function run(sql, params = []) {
  if (!dbInstance) throw new Error('Database not initialized');
  dbInstance.run(sql, params);
  if (!inTransaction) {
    saveDB();
  }
  return { changes: dbInstance.getRowsModified() };
}

function exec(sql) {
  if (!dbInstance) throw new Error('Database not initialized');
  dbInstance.exec(sql);
  if (!inTransaction) {
    saveDB();
  }
}

function transaction(fn) {
  if (!dbInstance) throw new Error('Database not initialized');
  const wasInTx = inTransaction;
  inTransaction = true;
  try {
    const result = fn();
    inTransaction = wasInTx;
    if (!inTransaction) {
      saveDB();
    }
    return result;
  } catch (err) {
    inTransaction = wasInTx;
    throw err;
  }
}

function createTables() {
  dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      branch TEXT,
      avatar TEXT
    );

    CREATE TABLE IF NOT EXISTS mentors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      branch TEXT NOT NULL,
      designation TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS students (
      student_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      branch TEXT NOT NULL,
      semester INTEGER NOT NULL,
      mentor_id TEXT,
      guardian_name TEXT,
      guardian_email TEXT,
      guardian_phone TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS attendance_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      month TEXT NOT NULL,
      attendance_percent REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS marks_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      test_name TEXT NOT NULL,
      marks_obtained REAL NOT NULL,
      max_marks REAL NOT NULL DEFAULT 100,
      test_date TEXT
    );

    CREATE TABLE IF NOT EXISTS attempt_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      attempt_number INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL,
      semester INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS fee_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      amount_due REAL NOT NULL,
      due_date TEXT NOT NULL,
      paid_date TEXT,
      days_overdue INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS risk_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT UNIQUE NOT NULL,
      computed_date TEXT NOT NULL,
      rule_score REAL NOT NULL,
      ml_score REAL NOT NULL,
      final_score REAL NOT NULL,
      final_tier TEXT NOT NULL,
      breakdown_json TEXT NOT NULL,
      previous_tier TEXT
    );

    CREATE TABLE IF NOT EXISTS counselling_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      mentor_id TEXT NOT NULL,
      mentor_name TEXT,
      note TEXT NOT NULL,
      status TEXT NOT NULL,
      action_plan TEXT,
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      student_name TEXT,
      recipient_type TEXT NOT NULL,
      channel TEXT NOT NULL,
      recipient_contact TEXT,
      message TEXT NOT NULL,
      message_hi TEXT,
      sent_at TEXT DEFAULT CURRENT_TIMESTAMP,
      status TEXT NOT NULL DEFAULT 'Delivered',
      trigger_reason TEXT
    );

    CREATE TABLE IF NOT EXISTS rule_config (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attendance_threshold REAL NOT NULL DEFAULT 65,
      attendance_weight REAL NOT NULL DEFAULT 30,
      backlog_weight_per_subject REAL NOT NULL DEFAULT 12,
      fee_overdue_days_threshold INTEGER NOT NULL DEFAULT 30,
      fee_overdue_weight REAL NOT NULL DEFAULT 20,
      marks_decline_weight REAL NOT NULL DEFAULT 25,
      tier_low_max REAL NOT NULL DEFAULT 30,
      tier_medium_max REAL NOT NULL DEFAULT 55,
      tier_high_max REAL NOT NULL DEFAULT 75,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

function seedInitialData() {
  const ruleCheck = queryOne('SELECT COUNT(*) as count FROM rule_config');
  if (ruleCheck.count === 0) {
    dbInstance.run(`
      INSERT INTO rule_config (
        attendance_threshold, attendance_weight, backlog_weight_per_subject,
        fee_overdue_days_threshold, fee_overdue_weight, marks_decline_weight,
        tier_low_max, tier_medium_max, tier_high_max
      ) VALUES (65, 30, 12, 30, 20, 25, 30, 55, 75);
    `);
  }

  const userCheck = queryOne('SELECT COUNT(*) as count FROM users');
  if (userCheck.count === 0) {
    const adminHash = bcrypt.hashSync('admin123', 8);
    const mentorHash = bcrypt.hashSync('mentor123', 8);

    dbInstance.run(`
      INSERT INTO users (id, username, password_hash, role, name, email, branch, avatar)
      VALUES 
        ('user_admin', 'admin', ?, 'Admin', 'Dr. G.T. Thampi', 'principal@tsec.edu', 'All Branches', ''),
        ('user_mentor', 'mentor', ?, 'Mentor', 'Prof. Maniroja Budhavarapu', 'maniroja@tsec.edu', 'Computer Engineering', '');
    `, [adminHash, mentorHash]);
  }

  const mentorCheck = queryOne('SELECT COUNT(*) as count FROM mentors');
  if (mentorCheck.count === 0) {
    dbInstance.run(`
      INSERT INTO mentors (id, name, email, phone, branch, designation)
      VALUES
        ('M_CS1', 'Prof. Maniroja Budhavarapu', 'maniroja@tsec.edu', '+91 98201 12345', 'Computer Engineering', 'Associate Professor & HOD'),
        ('M_CS2', 'Prof. Sunil Gidwani', 'sunil.g@tsec.edu', '+91 98202 23456', 'Computer Engineering', 'Assistant Professor'),
        ('M_IT1', 'Dr. Madhuri Rao', 'madhuri.r@tsec.edu', '+91 98203 34567', 'Information Technology', 'Professor & HOD'),
        ('M_IT2', 'Prof. Chetan Agarwal', 'chetan.a@tsec.edu', '+91 98204 45678', 'Information Technology', 'Assistant Professor'),
        ('M_EXTC1', 'Dr. Ashwini Kunte', 'ashwini.k@tsec.edu', '+91 98205 56789', 'EXTC', 'Professor & HOD'),
        ('M_MECH1', 'Prof. S. R. Sharma', 'sr.sharma@tsec.edu', '+91 98206 67890', 'Mechanical Engineering', 'Associate Professor');
    `);
  }
}

module.exports = {
  initDB,
  query,
  queryOne,
  run,
  exec,
  transaction,
  saveDB
};
