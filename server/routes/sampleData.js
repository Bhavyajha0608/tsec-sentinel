const express = require('express');
const router = express.Router();
const Papa = require('papaparse');

const SAMPLES = {
  attendance: [
    { student_id: 'TSEC2023CS001', name: 'Aarav Mehta', branch: 'Computer Engineering', semester: 5, month: 'January', attendance_percent: 54.2 },
    { student_id: 'TSEC2023CS002', name: 'Diya Sharma', branch: 'Computer Engineering', semester: 5, month: 'January', attendance_percent: 88.5 },
    { student_id: 'TSEC2023IT001', name: 'Rohan Verma', branch: 'Information Technology', semester: 5, month: 'January', attendance_percent: 61.0 },
    { student_id: 'TSEC2023EXTC001', name: 'Ananya Iyer', branch: 'EXTC', semester: 3, month: 'January', attendance_percent: 92.4 },
    { student_id: 'TSEC2023MECH001', name: 'Kabir Patil', branch: 'Mechanical Engineering', semester: 7, month: 'January', attendance_percent: 48.0 }
  ],
  marks: [
    { student_id: 'TSEC2023CS001', subject: 'Data Structures & Algorithms', test_name: 'Unit Test 3', marks_obtained: 32, max_marks: 100 },
    { student_id: 'TSEC2023CS002', subject: 'Data Structures & Algorithms', test_name: 'Unit Test 3', marks_obtained: 85, max_marks: 100 },
    { student_id: 'TSEC2023IT001', subject: 'Web Computing', test_name: 'Unit Test 3', marks_obtained: 44, max_marks: 100 },
    { student_id: 'TSEC2023EXTC001', subject: 'Signals & Systems', test_name: 'Unit Test 3', marks_obtained: 91, max_marks: 100 },
    { student_id: 'TSEC2023MECH001', subject: 'Thermodynamics', test_name: 'Unit Test 3', marks_obtained: 28, max_marks: 100 }
  ],
  attempts: [
    { student_id: 'TSEC2023CS001', subject: 'Engineering Mathematics III', attempt_number: 2, status: 'Fail', semester: 3 },
    { student_id: 'TSEC2023CS001', subject: 'Discrete Structures', attempt_number: 2, status: 'Pending', semester: 3 },
    { student_id: 'TSEC2023IT001', subject: 'Automata Theory', attempt_number: 2, status: 'Pending', semester: 4 },
    { student_id: 'TSEC2023MECH001', subject: 'Fluid Mechanics', attempt_number: 3, status: 'Fail', semester: 4 }
  ],
  fees: [
    { student_id: 'TSEC2023CS001', amount_due: 75000, due_date: '2026-07-15', days_overdue: 55, paid_date: '' },
    { student_id: 'TSEC2023CS002', amount_due: 115000, due_date: '2026-07-15', days_overdue: 0, paid_date: '2026-07-18' },
    { student_id: 'TSEC2023IT001', amount_due: 45000, due_date: '2026-08-10', days_overdue: 32, paid_date: '' },
    { student_id: 'TSEC2023MECH001', amount_due: 98000, due_date: '2026-07-01', days_overdue: 70, paid_date: '' }
  ],
  master: [
    { student_id: 'TSEC2023CS099', name: 'Ritesh Deshmukh', branch: 'Computer Engineering', semester: 5, attendance_percent: 46.5, subject: 'Database Systems', marks_obtained: 38, attempt_number: 2, status: 'Fail', amount_due: 85000, days_overdue: 45, guardian_name: 'Vilas Deshmukh', guardian_phone: '+91 9812345678' },
    { student_id: 'TSEC2023IT099', name: 'Tanvi Shinde', branch: 'Information Technology', semester: 5, attendance_percent: 88.0, subject: 'Cloud Security', marks_obtained: 82, attempt_number: 1, status: 'Pass', amount_due: 115000, days_overdue: 0, guardian_name: 'Suresh Shinde', guardian_phone: '+91 9823456789' },
    { student_id: 'TSEC2023EXTC099', name: 'Varun Kulkarni', branch: 'EXTC', semester: 3, attendance_percent: 58.2, subject: 'Signals & Systems', marks_obtained: 51, attempt_number: 2, status: 'Pending', amount_due: 65000, days_overdue: 28, guardian_name: 'Pradeep Kulkarni', guardian_phone: '+91 9834567890' }
  ]
};

router.get('/presentation-pdf', (req, res) => {
  const path = require('path');
  const pdfPath = path.join(__dirname, '..', '..', 'TSEC_Sentinel_Presentation_Deck.pdf');
  res.download(pdfPath, 'TSEC_Sentinel_Presentation_Deck.pdf');
});

router.get('/:type', (req, res) => {
  const type = req.params.type.toLowerCase();
  const sampleData = SAMPLES[type];

  if (!sampleData) {
    return res.status(404).json({ error: 'Sample type not found. Valid types: attendance, marks, attempts, fees' });
  }

  const csv = Papa.unparse(sampleData);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="tsec_sample_${type}.csv"`);
  res.send(csv);
});

module.exports = router;
