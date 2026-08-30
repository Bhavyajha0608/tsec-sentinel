const express = require('express');
const router = express.Router();
const multer = require('multer');
const Papa = require('papaparse');
const XLSX = require('xlsx');
const { query, queryOne, run, transaction } = require('../db');
const { recomputeAllRiskScores } = require('../riskEngine');

const upload = multer({ storage: multer.memoryStorage() });

const COLUMN_SYNONYMS = {
  student_id: ['student_id', 'student id', 'roll_no', 'roll no', 'roll_number', 'roll number', 'rollno', 'prn', 'prn_no', 'prn no', 'id', 'student', 'seat_no', 'seat no', 'sr_no', 'uid'],
  name: ['name', 'student_name', 'student name', 'candidate_name', 'candidate name', 'full_name', 'full name', 'first_name', 'student'],
  branch: ['branch', 'department', 'dept', 'discipline', 'course', 'stream'],
  semester: ['semester', 'sem', 'term', 'year', 'class'],
  month: ['month', 'period', 'academic_month', 'mon', 'month_name'],
  attendance_percent: ['attendance', 'attendance_percent', 'attendance percent', 'attendance_percentage', 'attendance %', 'att_pct', 'att %', 'percentage', 'attendance_rate', 'att', 'present_pct', 'present %', 'attendance_score'],
  subject: ['subject', 'subject_name', 'subject name', 'course_title', 'paper', 'course', 'sub'],
  test_name: ['test_name', 'test name', 'exam', 'test', 'assessment', 'exam_name', 'evaluation', 'unit_test', 'ut'],
  marks_obtained: ['marks', 'marks_obtained', 'marks obtained', 'score', 'test_score', 'internal_marks', 'marks_scored', 'obtained', 'total_score', 'ut1', 'ut2', 'prelim', 'theory_marks', 'ia_marks', 'marks_got'],
  max_marks: ['max_marks', 'max marks', 'total_marks', 'total marks', 'out_of', 'max', 'maximum_marks', 'maximum'],
  attempt_number: ['attempt_number', 'attempt number', 'attempt', 'attempts', 'attempt_no', 'attempt no', 'kt_count', 'backlogs_count', 'backlog_count', 'backlogs', 'kts', 'kt'],
  status: ['status', 'result', 'attempt_status', 'pass_fail', 'kt_status', 'verdict', 'clear_status'],
  amount_due: ['amount_due', 'amount due', 'fee_amount', 'fee due', 'amount', 'fees', 'due_amount', 'due fees', 'pending_fees', 'balance', 'fee', 'tuition_fee', 'tuition_due'],
  due_date: ['due_date', 'due date', 'fee_due_date', 'deadline', 'payment_deadline'],
  paid_date: ['paid_date', 'paid date', 'payment_date', 'date_paid'],
  days_overdue: ['days_overdue', 'days overdue', 'overdue_days', 'delay_days', 'delay', 'overdue', 'late_days', 'days_late'],
  guardian_name: ['guardian_name', 'guardian name', 'guardian', 'parent_name', 'parent name', 'father_name', 'mother_name', 'parent'],
  guardian_phone: ['guardian_phone', 'guardian phone', 'parent_phone', 'phone', 'mobile', 'contact', 'guardian_contact'],
  guardian_email: ['guardian_email', 'guardian email', 'parent_email', 'email', 'guardian_mail']
};

function autoDetectMapping(headers) {
  const mapping = {};
  const normalizedHeaders = headers.map(h => ({
    original: h,
    clean: String(h).trim().toLowerCase().replace(/[\s_-]+/g, '_')
  }));

  for (const [targetKey, synonyms] of Object.entries(COLUMN_SYNONYMS)) {
    for (const h of normalizedHeaders) {
      if (synonyms.includes(h.clean) || synonyms.some(syn => h.clean === syn.replace(/[\s_-]+/g, '_') || h.clean.includes(syn.replace(/[\s_-]+/g, '_')))) {
        if (!mapping[targetKey]) {
          mapping[targetKey] = h.original;
        }
      }
    }
  }

  // Fallback: If no student_id column found, check if first column contains ID or numbers
  if (!mapping.student_id && headers.length > 0) {
    mapping.student_id = headers[0];
  }

  return mapping;
}

function parseFileBuffer(file) {
  const ext = file.originalname.split('.').pop().toLowerCase();
  let rows = [];

  if (ext === 'csv' || ext === 'txt') {
    const csvText = file.buffer.toString('utf8');
    const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true, dynamicTyping: false });
    rows = parsed.data;
  } else if (ext === 'xlsx' || ext === 'xls') {
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    // Combine rows from all sheets or first sheet
    for (const sheetName of workbook.SheetNames) {
      const worksheet = workbook.Sheets[sheetName];
      const sheetRows = XLSX.utils.sheet_to_json(worksheet, { raw: false, defval: '' });
      if (sheetRows.length > 0) {
        rows.push(...sheetRows);
      }
    }
  } else {
    throw new Error('Unsupported file format. Please upload a .CSV or .XLSX spreadsheet.');
  }

  if (rows.length === 0) {
    throw new Error('The uploaded spreadsheet appears to be empty or unreadable.');
  }

  const headers = Object.keys(rows[0]);
  return { headers, rows };
}

// POST /api/upload/preview - Parse file & return detected mappings and sample data
router.post('/preview', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { headers, rows } = parseFileBuffer(req.file);
    const suggestedMapping = autoDetectMapping(headers);

    // Detect if this is a master multi-stream sheet
    const hasAttendance = !!suggestedMapping.attendance_percent;
    const hasMarks = !!suggestedMapping.marks_obtained;
    const hasBacklogs = !!suggestedMapping.attempt_number || !!suggestedMapping.status;
    const hasFees = !!suggestedMapping.amount_due || !!suggestedMapping.days_overdue;

    let detectedStreams = [];
    if (hasAttendance) detectedStreams.push('Attendance');
    if (hasMarks) detectedStreams.push('Marks');
    if (hasBacklogs) detectedStreams.push('Backlogs');
    if (hasFees) detectedStreams.push('Fees');

    let inferredType = req.body.dataType;
    if (!inferredType || inferredType === 'auto') {
      if (detectedStreams.length > 1) {
        inferredType = 'master';
      } else if (hasAttendance) {
        inferredType = 'attendance';
      } else if (hasMarks) {
        inferredType = 'marks';
      } else if (hasBacklogs) {
        inferredType = 'attempts';
      } else if (hasFees) {
        inferredType = 'fees';
      } else {
        inferredType = 'master';
      }
    }

    res.json({
      fileName: req.file.originalname,
      inferredType,
      detectedStreams,
      headers,
      suggestedMapping,
      sampleRows: rows.slice(0, 5),
      totalRows: rows.length
    });
  } catch (err) {
    console.error('Preview error:', err);
    res.status(400).json({ error: err.message || 'Failed to parse file' });
  }
});

// POST /api/upload/fuse - Merge validated data and recompute risk
router.post('/fuse', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    let dataType = req.body.dataType || 'auto';
    let customMapping = {};
    if (req.body.mapping) {
      try {
        customMapping = typeof req.body.mapping === 'string' ? JSON.parse(req.body.mapping) : req.body.mapping;
      } catch (e) {}
    }

    const { headers, rows } = parseFileBuffer(req.file);
    const mapping = Object.keys(customMapping).length > 0 ? { ...autoDetectMapping(headers), ...customMapping } : autoDetectMapping(headers);

    const studentIdCol = mapping.student_id || headers[0];
    let studentsCreated = 0;
    let studentsUpdated = 0;
    let attendanceCount = 0;
    let marksCount = 0;
    let attemptsCount = 0;
    let feesCount = 0;

    // Detect multi-subject columns (e.g. subjects listed directly as columns with marks)
    const knownKeys = Object.values(mapping);
    const potentialSubjectCols = headers.filter(h => !knownKeys.includes(h) && typeof h === 'string' && !['sr_no', 'index', 'id', 'notes'].includes(h.toLowerCase()));

    transaction(() => {
      for (const row of rows) {
        let studentId = row[studentIdCol] ? String(row[studentIdCol]).trim() : null;
        if (!studentId || studentId.toLowerCase() === 'total' || studentId.toLowerCase() === 'average') continue;

        // Auto format ID if just a number (e.g. "1" -> "TSEC2023CS001")
        if (/^\d+$/.test(studentId)) {
          studentId = `TSEC2023CS${studentId.padStart(3, '0')}`;
        }

        const studentName = (mapping.name && row[mapping.name]) ? String(row[mapping.name]).trim() : `Student ${studentId}`;
        const branch = (mapping.branch && row[mapping.branch]) ? String(row[mapping.branch]).trim() : 'Computer Engineering';
        const semester = parseInt(mapping.semester && row[mapping.semester]) || 5;
        const guardianName = (mapping.guardian_name && row[mapping.guardian_name]) ? String(row[mapping.guardian_name]).trim() : `Parent of ${studentName}`;
        const guardianPhone = (mapping.guardian_phone && row[mapping.guardian_phone]) ? String(row[mapping.guardian_phone]).trim() : '+91 9810000237';
        const guardianEmail = (mapping.guardian_email && row[mapping.guardian_email]) ? String(row[mapping.guardian_email]).trim() : `guardian.${studentId.toLowerCase()}@gmail.com`;

        // 1. Check / Insert Student
        const existingStudent = queryOne('SELECT student_id FROM students WHERE student_id = ?', [studentId]);
        if (!existingStudent) {
          run(`
            INSERT INTO students (student_id, name, branch, semester, mentor_id, guardian_name, guardian_email, guardian_phone)
            VALUES (?, ?, ?, ?, 'M_CS1', ?, ?, ?)
          `, [studentId, studentName, branch, semester, guardianName, guardianEmail, guardianPhone]);
          studentsCreated++;
        } else {
          if (mapping.name && row[mapping.name]) {
            run(`UPDATE students SET name = ?, branch = ?, semester = ? WHERE student_id = ?`, [studentName, branch, semester, studentId]);
          }
          studentsUpdated++;
        }

        // 2. Attendance Ingestion
        if (dataType === 'attendance' || dataType === 'master' || dataType === 'auto' || mapping.attendance_percent) {
          const rawAtt = mapping.attendance_percent ? row[mapping.attendance_percent] : (dataType === 'attendance' ? row[headers[1]] : null);
          if (rawAtt !== null && rawAtt !== undefined && rawAtt !== '') {
            let attPct = parseFloat(String(rawAtt).replace('%', '').trim());
            if (!isNaN(attPct)) {
              if (attPct <= 1.0 && attPct > 0) attPct = attPct * 100; // Handle decimal e.g. 0.85 -> 85
              const month = (mapping.month && row[mapping.month]) ? String(row[mapping.month]).trim() : 'Current Term';
              
              // Upsert or insert attendance
              run(`DELETE FROM attendance_records WHERE student_id = ? AND month = ?`, [studentId, month]);
              run(`
                INSERT INTO attendance_records (student_id, month, attendance_percent)
                VALUES (?, ?, ?)
              `, [studentId, month, Math.min(100, Math.max(0, attPct))]);
              attendanceCount++;
            }
          }
        }

        // 3. Marks Ingestion
        if (dataType === 'marks' || dataType === 'master' || dataType === 'auto' || mapping.marks_obtained) {
          const rawMarks = mapping.marks_obtained ? row[mapping.marks_obtained] : null;
          if (rawMarks !== null && rawMarks !== undefined && rawMarks !== '') {
            const marks = parseFloat(String(rawMarks).replace('%', '').trim());
            if (!isNaN(marks)) {
              const subject = (mapping.subject && row[mapping.subject]) ? String(row[mapping.subject]).trim() : 'Applied Engineering';
              const testName = (mapping.test_name && row[mapping.test_name]) ? String(row[mapping.test_name]).trim() : 'Assessment Evaluation';
              const maxMarks = parseFloat(mapping.max_marks && row[mapping.max_marks]) || 100;
              run(`
                INSERT INTO marks_records (student_id, subject, test_name, marks_obtained, max_marks, test_date)
                VALUES (?, ?, ?, ?, ?, date('now'))
              `, [studentId, subject, testName, marks, maxMarks]);
              marksCount++;
            }
          }

          // If row has individual subject score columns (e.g. Maths: 75, DSA: 80)
          for (const sCol of potentialSubjectCols) {
            const val = parseFloat(row[sCol]);
            if (!isNaN(val) && val >= 0 && val <= 100) {
              run(`
                INSERT INTO marks_records (student_id, subject, test_name, marks_obtained, max_marks, test_date)
                VALUES (?, ?, 'Unit Test', ?, 100, date('now'))
              `, [studentId, sCol, val]);
              marksCount++;
            }
          }
        }

        // 4. Backlog / KT Ingestion
        if (dataType === 'attempts' || dataType === 'master' || dataType === 'auto' || mapping.attempt_number || mapping.status) {
          const rawAttempts = mapping.attempt_number ? row[mapping.attempt_number] : null;
          const rawStatus = mapping.status ? String(row[mapping.status]).trim() : null;

          if (rawAttempts !== null || rawStatus !== null) {
            const attemptCount = parseInt(rawAttempts) || 1;
            const status = rawStatus || (attemptCount > 1 ? 'Fail' : 'Pass');
            const subject = (mapping.subject && row[mapping.subject]) ? String(row[mapping.subject]).trim() : 'Core Technical Subject';
            
            // If backlog exists, record attempt
            if (status.toLowerCase().includes('fail') || status.toLowerCase().includes('pending') || attemptCount > 1) {
              run(`
                INSERT INTO attempt_history (student_id, subject, attempt_number, status, semester)
                VALUES (?, ?, ?, ?, ?)
              `, [studentId, subject, attemptCount, status, semester]);
              attemptsCount++;
            }
          }
        }

        // 5. Fee Record Ingestion
        if (dataType === 'fees' || dataType === 'master' || dataType === 'auto' || mapping.amount_due || mapping.days_overdue) {
          const rawAmount = mapping.amount_due ? row[mapping.amount_due] : null;
          const rawOverdue = mapping.days_overdue ? row[mapping.days_overdue] : null;

          if (rawAmount !== null || rawOverdue !== null) {
            const amountDue = parseFloat(String(rawAmount || '50000').replace(/[^0-9.]/g, '')) || 50000;
            const daysOverdue = parseInt(rawOverdue) || 0;
            const dueDate = (mapping.due_date && row[mapping.due_date]) ? String(row[mapping.due_date]).trim() : '2026-08-01';
            const paidDate = (mapping.paid_date && row[mapping.paid_date]) ? String(row[mapping.paid_date]).trim() : (daysOverdue === 0 ? '2026-08-05' : null);

            run(`
              INSERT INTO fee_records (student_id, amount_due, due_date, paid_date, days_overdue)
              VALUES (?, ?, ?, ?, ?)
            `, [studentId, amountDue, dueDate, paidDate, daysOverdue]);
            feesCount++;
          }
        }
      }
    });

    // Recompute all risk scores after ingestion
    const recomputeResult = recomputeAllRiskScores();

    // Query tier counts
    const tierCounts = query(`
      SELECT final_tier, COUNT(*) as count 
      FROM risk_scores 
      GROUP BY final_tier 
      ORDER BY count DESC
    `);

    res.json({
      success: true,
      dataType,
      summary: {
        studentsCreated,
        studentsUpdated,
        attendanceCount,
        marksCount,
        attemptsCount,
        feesCount,
        totalEvaluated: recomputeResult.totalEvaluated,
        notificationsTriggered: recomputeResult.notificationsGeneratedCount,
        tierCounts
      },
      message: `✓ Ingestion Successful! Processed ${rows.length} rows (${studentsCreated} new students, ${attendanceCount} attendance, ${marksCount} marks, ${attemptsCount} backlogs, ${feesCount} fees). Risk scores recomputed across institute.`
    });
  } catch (err) {
    console.error('Data fusion error:', err);
    res.status(500).json({ error: err.message || 'Failed to fuse spreadsheet data' });
  }
});

module.exports = router;
