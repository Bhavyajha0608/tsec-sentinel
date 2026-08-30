const { query, queryOne, run, transaction } = require('./db');

function getStudentData(studentId) {
  const student = queryOne('SELECT * FROM students WHERE student_id = ?', [studentId]);
  if (!student) return null;

  const attendanceRecords = query(
    'SELECT * FROM attendance_records WHERE student_id = ? ORDER BY id ASC',
    [studentId]
  );
  
  const marksRecords = query(
    'SELECT * FROM marks_records WHERE student_id = ? ORDER BY id ASC',
    [studentId]
  );
  
  const attemptHistory = query(
    'SELECT * FROM attempt_history WHERE student_id = ? ORDER BY id ASC',
    [studentId]
  );
  
  const feeRecords = query(
    'SELECT * FROM fee_records WHERE student_id = ? ORDER BY id DESC',
    [studentId]
  );

  const mentor = student.mentor_id 
    ? queryOne('SELECT * FROM mentors WHERE id = ?', [student.mentor_id])
    : null;

  return {
    student,
    mentor,
    attendanceRecords,
    marksRecords,
    attemptHistory,
    feeRecords
  };
}

function computeStudentRisk(studentData, ruleConfig) {
  const { student, attendanceRecords, marksRecords, attemptHistory, feeRecords } = studentData;

  const attThreshold = Number(ruleConfig.attendance_threshold) || 65;
  const attWeight = Number(ruleConfig.attendance_weight) || 30;
  const backlogWeight = Number(ruleConfig.backlog_weight_per_subject) || 12;
  const feeDaysThreshold = Number(ruleConfig.fee_overdue_days_threshold) || 30;
  const feeWeight = Number(ruleConfig.fee_overdue_weight) || 20;
  const marksDeclineWeight = Number(ruleConfig.marks_decline_weight) || 25;
  
  const tierLowMax = Number(ruleConfig.tier_low_max) || 30;
  const tierMedMax = Number(ruleConfig.tier_medium_max) || 55;
  const tierHighMax = Number(ruleConfig.tier_high_max) || 75;

  // 1. Attendance Analysis
  let avgAttendance = 85;
  let attendancePenalty = 0;
  let attendanceExplanation = 'Attendance is healthy';
  if (attendanceRecords.length > 0) {
    const sum = attendanceRecords.reduce((acc, r) => acc + Number(r.attendance_percent), 0);
    avgAttendance = Math.round((sum / attendanceRecords.length) * 10) / 10;
    
    if (avgAttendance < attThreshold) {
      const deficit = attThreshold - avgAttendance;
      attendancePenalty = Math.min(attWeight, (deficit / attThreshold) * attWeight * 1.5);
      attendanceExplanation = `Attendance is ${avgAttendance}% (below college threshold of ${attThreshold}%)`;
    } else if (avgAttendance < 75) {
      attendancePenalty = Math.min(attWeight * 0.3, ((75 - avgAttendance) / 10) * (attWeight * 0.3));
      attendanceExplanation = `Attendance is ${avgAttendance}% (near threshold warning zone)`;
    } else {
      attendanceExplanation = `Attendance is good at ${avgAttendance}%`;
    }
  }

  // 2. Backlog / Attempt History Analysis
  const activeBacklogs = attemptHistory.filter(
    a => a.status === 'Fail' || a.status === 'Pending'
  );
  const totalAttempts = attemptHistory.reduce(
    (acc, a) => acc + (a.attempt_number > 1 ? a.attempt_number - 1 : 0),
    0
  );
  const backlogPenalty = Math.min(35, (activeBacklogs.length * backlogWeight) + (totalAttempts * 4));
  let backlogExplanation = 'No active backlogs';
  if (activeBacklogs.length > 0) {
    const subjects = activeBacklogs.map(a => a.subject).slice(0, 2).join(', ');
    backlogExplanation = `${activeBacklogs.length} active backlog(s) (${subjects}${activeBacklogs.length > 2 ? '...' : ''})`;
  }

  // 3. Fee Status Analysis
  let maxDaysOverdue = 0;
  let feePenalty = 0;
  let totalOverdueAmount = 0;
  let feeExplanation = 'Fee payments are up to date';
  if (feeRecords.length > 0) {
    for (const f of feeRecords) {
      if (!f.paid_date && f.days_overdue > 0) {
        if (f.days_overdue > maxDaysOverdue) maxDaysOverdue = f.days_overdue;
        totalOverdueAmount += Number(f.amount_due) || 0;
      }
    }
    if (maxDaysOverdue >= feeDaysThreshold) {
      const overdueRatio = Math.min(1.5, maxDaysOverdue / feeDaysThreshold);
      feePenalty = Math.min(feeWeight, overdueRatio * (feeWeight * 0.8));
      feeExplanation = `Fee overdue by ${maxDaysOverdue} days (₹${totalOverdueAmount.toLocaleString('en-IN')} pending)`;
    } else if (maxDaysOverdue > 0) {
      feePenalty = Math.min(feeWeight * 0.3, (maxDaysOverdue / feeDaysThreshold) * (feeWeight * 0.3));
      feeExplanation = `Fee overdue by ${maxDaysOverdue} days`;
    }
  }

  // 4. Marks Progression & Trend Analysis
  let avgMarks = 70;
  let marksPenalty = 0;
  let isDeclining = false;
  let declineAmount = 0;
  let marksExplanation = 'Academic test performance is consistent';

  if (marksRecords.length > 0) {
    const marksList = marksRecords.map(m => (Number(m.marks_obtained) / Number(m.max_marks || 100)) * 100);
    const sumMarks = marksList.reduce((a, b) => a + b, 0);
    avgMarks = Math.round((sumMarks / marksList.length) * 10) / 10;

    // Check consecutive declining trend (last 3 tests if available)
    if (marksList.length >= 3) {
      const last3 = marksList.slice(-3);
      if (last3[0] > last3[1] && last3[1] > last3[2]) {
        isDeclining = true;
        declineAmount = Math.round((last3[0] - last3[2]) * 10) / 10;
      }
    } else if (marksList.length >= 2) {
      const last2 = marksList.slice(-2);
      if (last2[0] - last2[1] >= 12) {
        isDeclining = true;
        declineAmount = Math.round((last2[0] - last2[1]) * 10) / 10;
      }
    }

    if (avgMarks < 40) {
      marksPenalty += marksDeclineWeight * 0.8;
      marksExplanation = `Critical average score (${avgMarks}%) across internal assessments`;
    } else if (avgMarks < 55) {
      marksPenalty += marksDeclineWeight * 0.4;
      marksExplanation = `Sub-par average test score (${avgMarks}%)`;
    }

    if (isDeclining) {
      marksPenalty += marksDeclineWeight * 0.6;
      marksExplanation = `Marks declining consecutively (dropped by ${declineAmount}% in recent tests)`;
    }
    marksPenalty = Math.min(marksDeclineWeight, marksPenalty);
  }

  // Rule-based Total Score
  const rawRuleScore = attendancePenalty + backlogPenalty + feePenalty + marksPenalty;
  const ruleScore = Math.min(100, Math.max(0, Math.round(rawRuleScore * 10) / 10));

  // Machine Learning Score (Logistic Regression with calibrated feature weights)
  // Features normalized to 0-1
  const xAtt = Math.max(0, (100 - avgAttendance) / 100);
  const xBacklog = Math.min(1, activeBacklogs.length / 4);
  const xFee = Math.min(1, maxDaysOverdue / 90);
  const xMarks = Math.max(0, (100 - avgMarks) / 100);
  const xDecline = isDeclining ? 1.0 : 0.0;

  // Calibrated logit
  const z = -3.2 + (3.8 * xAtt) + (4.1 * xBacklog) + (2.5 * xFee) + (3.2 * xMarks) + (1.9 * xDecline);
  const mlProb = 1 / (1 + Math.exp(-z));
  const mlScore = Math.min(100, Math.max(0, Math.round(mlProb * 1000) / 10));

  // Hybrid final score (60% Rule + 40% ML)
  const finalScore = Math.min(100, Math.max(0, Math.round((0.6 * ruleScore + 0.4 * mlScore) * 10) / 10));

  // Determine Risk Tier
  let finalTier = 'Low';
  if (finalScore > tierHighMax) {
    finalTier = 'Critical';
  } else if (finalScore > tierMedMax) {
    finalTier = 'High';
  } else if (finalScore > tierLowMax) {
    finalTier = 'Medium';
  }

  // Factor breakdown for SHAP-lite explainability
  const totalPenaltyPoints = (attendancePenalty + backlogPenalty + feePenalty + marksPenalty) || 1;
  const breakdown = {
    attendance: {
      score: Math.round(attendancePenalty * 10) / 10,
      weight: attWeight,
      currentValue: `${avgAttendance}%`,
      threshold: `${attThreshold}%`,
      percentageContribution: Math.round((attendancePenalty / totalPenaltyPoints) * 100),
      explanation: attendanceExplanation
    },
    backlogs: {
      score: Math.round(backlogPenalty * 10) / 10,
      weight: backlogWeight * 2,
      currentValue: `${activeBacklogs.length} backlogs`,
      percentageContribution: Math.round((backlogPenalty / totalPenaltyPoints) * 100),
      explanation: backlogExplanation
    },
    fees: {
      score: Math.round(feePenalty * 10) / 10,
      weight: feeWeight,
      currentValue: maxDaysOverdue > 0 ? `${maxDaysOverdue} days overdue` : 'Paid',
      percentageContribution: Math.round((feePenalty / totalPenaltyPoints) * 100),
      explanation: feeExplanation
    },
    academicTrend: {
      score: Math.round(marksPenalty * 10) / 10,
      weight: marksDeclineWeight,
      currentValue: `${avgMarks}% avg`,
      percentageContribution: Math.round((marksPenalty / totalPenaltyPoints) * 100),
      explanation: marksExplanation
    },
    metricsSummary: {
      avgAttendance,
      activeBacklogsCount: activeBacklogs.length,
      daysOverdue: maxDaysOverdue,
      totalOverdueAmount,
      avgMarks,
      isDeclining
    }
  };

  return {
    studentId: student.student_id,
    studentName: student.name,
    ruleScore,
    mlScore,
    finalScore,
    finalTier,
    breakdown
  };
}

function recomputeAllRiskScores() {
  const ruleConfig = queryOne('SELECT * FROM rule_config ORDER BY id DESC LIMIT 1') || {
    attendance_threshold: 65,
    attendance_weight: 30,
    backlog_weight_per_subject: 12,
    fee_overdue_days_threshold: 30,
    fee_overdue_weight: 20,
    marks_decline_weight: 25,
    tier_low_max: 30,
    tier_medium_max: 55,
    tier_high_max: 75
  };

  const students = query('SELECT student_id, name, mentor_id, guardian_name, guardian_email, guardian_phone FROM students');
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  const notificationsGenerated = [];

  transaction(() => {
    for (const st of students) {
      const studentData = getStudentData(st.student_id);
      if (!studentData) continue;

      const previousRisk = queryOne('SELECT final_tier FROM risk_scores WHERE student_id = ?', [st.student_id]);
      const prevTier = previousRisk ? previousRisk.final_tier : null;

      const calculated = computeStudentRisk(studentData, ruleConfig);

      // Upsert into risk_scores
      run(`
        INSERT INTO risk_scores (
          student_id, computed_date, rule_score, ml_score, final_score, final_tier, breakdown_json, previous_tier
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(student_id) DO UPDATE SET
          computed_date = excluded.computed_date,
          rule_score = excluded.rule_score,
          ml_score = excluded.ml_score,
          final_score = excluded.final_score,
          final_tier = excluded.final_tier,
          breakdown_json = excluded.breakdown_json,
          previous_tier = excluded.previous_tier;
      `, [
        calculated.studentId,
        now,
        calculated.ruleScore,
        calculated.mlScore,
        calculated.finalScore,
        calculated.finalTier,
        JSON.stringify(calculated.breakdown),
        prevTier
      ]);

      // Auto Notification trigger if High or Critical tier
      if (calculated.finalTier === 'Critical' || calculated.finalTier === 'High') {
        const triggerReason = `Elevated dropout risk (${calculated.finalTier} Tier - Score: ${calculated.finalScore}/100)`;
        
        // Notify Mentor
        if (studentData.mentor) {
          const mentorMsg = `[TSEC SENTINEL ALERT] Student ${st.name} (${st.student_id}) has reached ${calculated.finalTier.toUpperCase()} risk tier (Score: ${calculated.finalScore}/100). Key flags: ${calculated.breakdown.attendance.explanation}; ${calculated.breakdown.backlogs.explanation}. Early counselling is strongly recommended.`;
          
          run(`
            INSERT INTO notifications (
              student_id, student_name, recipient_type, channel, recipient_contact, message, message_hi, trigger_reason, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Delivered')
          `, [
            st.student_id,
            st.name,
            'Mentor',
            'Email',
            studentData.mentor.email,
            mentorMsg,
            null,
            triggerReason
          ]);
          notificationsGenerated.push({ recipient: 'Mentor', student: st.name });
        }

        // Notify Guardian
        if (st.guardian_email || st.guardian_phone) {
          const guardianMsg = `Dear Parent/Guardian, Thadomal Shahani Engineering College (TSEC) Student Welfare Committee requests a brief supportive academic counselling session regarding ${st.name}'s attendance and internal test progress. Please contact the mentor at your earliest convenience.`;
          const guardianMsgHi = `आदरणीय अभिभावक, थाडोमल शाहनी इंजीनियरिंग कॉलेज (TSEC) छात्र कल्याण समिति ${st.name} की उपस्थिति और आंतरिक परीक्षा प्रगति के संबंध में एक संक्षिप्त शैक्षणिक परामर्श सत्र का अनुरोध करती है। कृपया जल्द से जल्द शिक्षक परामर्शदाता से संपर्क करें।`;
          
          run(`
            INSERT INTO notifications (
              student_id, student_name, recipient_type, channel, recipient_contact, message, message_hi, trigger_reason, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Delivered')
          `, [
            st.student_id,
            st.name,
            'Guardian',
            st.guardian_phone ? 'SMS' : 'Email',
            st.guardian_phone || st.guardian_email,
            guardianMsg,
            guardianMsgHi,
            triggerReason
          ]);
          notificationsGenerated.push({ recipient: 'Guardian', student: st.name });
        }
      }
    }
  });

  return {
    totalEvaluated: students.length,
    notificationsGeneratedCount: notificationsGenerated.length,
    timestamp: now
  };
}

module.exports = {
  getStudentData,
  computeStudentRisk,
  recomputeAllRiskScores
};
