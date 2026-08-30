const { initDB, query, run, exec, transaction } = require('./db');
const { recomputeAllRiskScores } = require('./riskEngine');

const INDIAN_FIRST_NAMES = [
  'Aarav', 'Aditya', 'Advait', 'Agastya', 'Akash', 'Alok', 'Aman', 'Amit', 'Anand', 'Aniket', 
  'Aniruddh', 'Ankit', 'Ansh', 'Arjun', 'Aryan', 'Ayush', 'Bhavya', 'Chirag', 'Dev', 'Dhruv', 
  'Gaurav', 'Harsh', 'Hrishikesh', 'Ishan', 'Jay', 'Kabir', 'Karan', 'Kunal', 'Manish', 'Mayank', 
  'Mohit', 'Nikhil', 'Omkar', 'Parth', 'Pranav', 'Prateek', 'Rahul', 'Rishi', 'Ritesh', 'Rohan', 
  'Rohit', 'Sahil', 'Samar', 'Sameer', 'Sanket', 'Saurabh', 'Siddharth', 'Suyash', 'Tanmay', 'Utkarsh', 
  'Varun', 'Vedant', 'Vikas', 'Vivek', 'Yash', 'Aaditi', 'Aanya', 'Aarohi', 'Aditi', 'Akanksha', 
  'Amrita', 'Ananya', 'Anika', 'Ankita', 'Anushka', 'Avani', 'Bhavana', 'Deepika', 'Disha', 'Diya', 
  'Divya', 'Gauri', 'Isha', 'Janhavi', 'Kavya', 'Khushi', 'Komal', 'Kritika', 'Mansi', 'Meera', 
  'Neha', 'Nidhi', 'Nikita', 'Palak', 'Pooja', 'Prachi', 'Prerana', 'Priya', 'Priyanka', 'Radhika', 
  'Rhea', 'Riddhi', 'Riya', 'Sakshi', 'Saloni', 'Samiksha', 'Sanika', 'Sara', 'Shreya', 'Shruti', 
  'Simran', 'Sneha', 'Srishti', 'Swati', 'Tanvi', 'Tara', 'Trisha', 'Urvi', 'Vaishnavi', 'Vidhi'
];

const INDIAN_LAST_NAMES = [
  'Sharma', 'Mehta', 'Patel', 'Shah', 'Verma', 'Gupta', 'Iyer', 'Patil', 'Joshi', 'Deshmukh',
  'Kulkarni', 'Gidwani', 'Wadhwa', 'Ahuja', 'Bhatia', 'Nair', 'Rao', 'Kapoor', 'Shinde', 'Sawant',
  'Pawar', 'Chawla', 'Singhania', 'Bansal', 'Agrawal', 'Makhija', 'Thakur', 'Gawade', 'Rane', 'Choudhary',
  'Malhotra', 'Bose', 'Menon', 'Pillai', 'Tambe', 'Kamble', 'Bhat', 'Fernandes', 'Chauhan',
  'Pandey', 'Mishra', 'Tiwari', 'Dubey', 'Soni', 'Chaturvedi', 'Sethi', 'Juneja', 'Lulla', 'Hiranandani'
];

const INDIAN_GUARDIAN_FIRST_NAMES = [
  'Rajesh', 'Sanjay', 'Ramesh', 'Sunil', 'Vijay', 'Manoj', 'Anil', 'Mukesh', 'Mahesh', 'Ashok',
  'Deepak', 'Suresh', 'Dinesh', 'Ajay', 'Prakash', 'Satish', 'Nitin', 'Pradeep', 'Subhash', 'Kishore'
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const BRANCHES = [
  { name: 'Computer Engineering', code: 'CS', mentors: ['M_CS1', 'M_CS2'], subjects: ['Data Structures & Algorithms', 'Database Systems', 'Computer Networks', 'Operating Systems'] },
  { name: 'Information Technology', code: 'IT', mentors: ['M_IT1', 'M_IT2'], subjects: ['Web Computing', 'Software Engineering', 'Automata Theory', 'Cloud Security'] },
  { name: 'EXTC', code: 'EXTC', mentors: ['M_EXTC1'], subjects: ['Signals & Systems', 'Electromagnetics', 'Digital Communication', 'Microprocessors'] },
  { name: 'Mechanical Engineering', code: 'MECH', mentors: ['M_MECH1'], subjects: ['Thermodynamics', 'Fluid Mechanics', 'Strength of Materials', 'Kinematics of Machinery'] }
];

const MONTHS = ['July', 'August', 'September', 'October', 'November', 'December'];

async function seedDatabase() {
  await initDB();
  console.log('Seeding TSEC Sentinel database with 150 realistic students...');

  let totalSeeded = 0;

  transaction(() => {
    exec(`
      DELETE FROM notifications;
      DELETE FROM counselling_logs;
      DELETE FROM risk_scores;
      DELETE FROM fee_records;
      DELETE FROM attempt_history;
      DELETE FROM marks_records;
      DELETE FROM attendance_records;
      DELETE FROM students;
    `);

    let studentCounter = 1;

    const branchDistribution = [
      { branchIdx: 0, count: 45 }, // CS
      { branchIdx: 1, count: 40 }, // IT
      { branchIdx: 2, count: 35 }, // EXTC
      { branchIdx: 3, count: 30 }  // MECH
    ];

    for (const dist of branchDistribution) {
      const branchInfo = BRANCHES[dist.branchIdx];

      for (let i = 0; i < dist.count; i++) {
        const studentNumStr = String(studentCounter).padStart(3, '0');
        const rollNo = `TSEC2023${branchInfo.code}${studentNumStr}`;
        
        // Deterministic high-quality Indian name generation
        const firstName = INDIAN_FIRST_NAMES[(studentCounter * 7 + i) % INDIAN_FIRST_NAMES.length];
        const lastName = INDIAN_LAST_NAMES[(studentCounter * 11 + i) % INDIAN_LAST_NAMES.length];
        const fullName = `${firstName} ${lastName}`;
        const semester = [3, 5, 7][(studentCounter + i) % 3];
        const mentorId = branchInfo.mentors[i % branchInfo.mentors.length];
        const guardianFirst = INDIAN_GUARDIAN_FIRST_NAMES[(studentCounter * 3) % INDIAN_GUARDIAN_FIRST_NAMES.length];
        const guardianName = `${guardianFirst} ${lastName}`;
        const guardianEmail = `guardian.${lastName.toLowerCase()}.${studentNumStr}@gmail.com`;
        const guardianPhone = `+91 98${String(10000000 + studentCounter * 237).substring(0, 8)}`;

        // Archetype target: ~6% Critical (8-10), ~15% High (22-24), ~21% Moderate (30-32), ~58% Healthy (85-90)
        let archetype = 'HEALTHY';
        if (studentCounter <= 9) {
          archetype = 'CRITICAL';
        } else if (studentCounter <= 32) {
          archetype = 'HIGH_RISK';
        } else if (studentCounter <= 64) {
          archetype = 'MODERATE';
        } else {
          archetype = 'HEALTHY';
        }

        // 1. Insert Student
        run(`
          INSERT INTO students (
            student_id, name, branch, semester, mentor_id, guardian_name, guardian_email, guardian_phone
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          rollNo, fullName, branchInfo.name, semester, mentorId, guardianName, guardianEmail, guardianPhone
        ]);

        // 2. Insert 6 Months Attendance Records
        for (const month of MONTHS) {
          let att = 88;
          if (archetype === 'CRITICAL') {
            att = randInt(38, 50);
          } else if (archetype === 'HIGH_RISK') {
            att = randInt(56, 63);
          } else if (archetype === 'MODERATE') {
            att = randInt(66, 74);
          } else {
            att = randInt(82, 98);
          }

          run(`
            INSERT INTO attendance_records (student_id, month, attendance_percent)
            VALUES (?, ?, ?)
          `, [rollNo, month, att]);
        }

        // 3. Insert Test Marks
        const selectedSubjects = branchInfo.subjects.slice(0, 3);
        for (const subj of selectedSubjects) {
          let t1 = 75, t2 = 78, t3 = 80;

          if (archetype === 'CRITICAL') {
            t1 = randInt(38, 48);
            t2 = randInt(28, 38);
            t3 = randInt(20, 30); // steep decline & fail
          } else if (archetype === 'HIGH_RISK') {
            t1 = randInt(65, 75);
            t2 = randInt(54, 62);
            t3 = randInt(46, 54); // moderate decline
          } else if (archetype === 'MODERATE') {
            t1 = randInt(62, 72);
            t2 = randInt(60, 70);
            t3 = randInt(58, 68);
          } else {
            t1 = randInt(75, 92);
            t2 = randInt(78, 95);
            t3 = randInt(80, 98);
          }

          const tests = [
            { name: 'Unit Test 1', marks: t1, date: '2026-08-15' },
            { name: 'Unit Test 2', marks: t2, date: '2026-09-28' },
            { name: 'Semester Prelim', marks: t3, date: '2026-11-12' }
          ];

          for (const test of tests) {
            run(`
              INSERT INTO marks_records (student_id, subject, test_name, marks_obtained, max_marks, test_date)
              VALUES (?, ?, ?, ?, 100, ?)
            `, [rollNo, subj, test.name, test.marks, test.date]);
          }
        }

        // 4. Backlogs
        if (archetype === 'CRITICAL') {
          for (let b = 0; b < 3; b++) {
            const subj = branchInfo.subjects[b % branchInfo.subjects.length];
            run(`
              INSERT INTO attempt_history (student_id, subject, attempt_number, status, semester)
              VALUES (?, ?, 2, 'Fail', ?)
            `, [rollNo, subj, Math.max(1, semester - 1)]);
          }
        } else if (archetype === 'HIGH_RISK') {
          const subj = branchInfo.subjects[0];
          run(`
            INSERT INTO attempt_history (student_id, subject, attempt_number, status, semester)
            VALUES (?, ?, 2, 'Pending', ?)
          `, [rollNo, subj, Math.max(1, semester - 1)]);
        } else if (archetype === 'MODERATE' && (studentCounter % 2 === 0)) {
          run(`
            INSERT INTO attempt_history (student_id, subject, attempt_number, status, semester)
            VALUES (?, ?, 1, 'Pass', ?)
          `, [rollNo, branchInfo.subjects[0], Math.max(1, semester - 1)]);
        }

        // 5. Fee Records
        if (archetype === 'CRITICAL') {
          run(`
            INSERT INTO fee_records (student_id, amount_due, due_date, paid_date, days_overdue)
            VALUES (?, 95000, '2026-07-15', NULL, 65)
          `, [rollNo]);
        } else if (archetype === 'HIGH_RISK' && (studentCounter % 2 === 0)) {
          run(`
            INSERT INTO fee_records (student_id, amount_due, due_date, paid_date, days_overdue)
            VALUES (?, 55000, '2026-08-10', NULL, 35)
          `, [rollNo]);
        } else if (archetype === 'MODERATE' && (studentCounter % 3 === 0)) {
          run(`
            INSERT INTO fee_records (student_id, amount_due, due_date, paid_date, days_overdue)
            VALUES (?, 35000, '2026-08-20', NULL, 15)
          `, [rollNo]);
        } else {
          run(`
            INSERT INTO fee_records (student_id, amount_due, due_date, paid_date, days_overdue)
            VALUES (?, 115000, '2026-07-15', '2026-07-20', 0)
          `, [rollNo]);
        }

        studentCounter++;
      }
    }
    totalSeeded = studentCounter - 1;
  });

  const result = recomputeAllRiskScores();
  console.log(`Risk scores calculated for ${result.totalEvaluated} students.`);

  // Sample counselling logs
  const criticalStudents = query(`
    SELECT s.student_id, s.name, s.mentor_id, m.name as mentor_name 
    FROM students s
    JOIN risk_scores r ON s.student_id = r.student_id
    LEFT JOIN mentors m ON s.mentor_id = m.id
    WHERE r.final_tier IN ('Critical', 'High')
    LIMIT 8
  `);

  transaction(() => {
    const statuses = ['Flagged', 'Contacted', 'Scheduled', 'Resolved'];
    criticalStudents.forEach((st, idx) => {
      const status = statuses[idx % statuses.length];
      const notes = [
        'Flagged automatically due to attendance falling below 50% and 3 active backlogs. Emergency academic intervention triggered.',
        'Contacted guardian and student. Family experiencing financial and transport issues; arranged flexible remedial slots.',
        'Counselling session conducted with HOD. Academic recovery plan approved with bi-weekly check-ins.',
        'Student attendance improved to 72% in current month. Completed 2 backlog tutorials successfully.'
      ];
      const actionPlans = [
        'Notify class coordinator and schedule 1-on-1 review.',
        'Enroll in remedial tutoring for Mathematics and monitor daily attendance.',
        'Provide fee instalment structure and mentor check-in every Friday.',
        'Mentorship active; target attendance > 75% by mid-term.'
      ];

      run(`
        INSERT INTO counselling_logs (student_id, mentor_id, mentor_name, note, status, action_plan, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now', '-${idx * 2} days'))
      `, [
        st.student_id,
        st.mentor_id || 'M_CS1',
        st.mentor_name || 'Academic Mentor',
        notes[idx % notes.length],
        status,
        actionPlans[idx % actionPlans.length]
      ]);
    });
  });

  const tierCounts = query(`
    SELECT final_tier, COUNT(*) as count 
    FROM risk_scores 
    GROUP BY final_tier 
    ORDER BY count DESC
  `);
  console.log('Final Tier Breakdown:', tierCounts);

  return { success: true, count: totalSeeded, tierCounts };
}

if (require.main === module) {
  seedDatabase().then(() => {
    console.log('Seed completed successfully!');
    process.exit(0);
  }).catch(err => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}

module.exports = { seedDatabase };
