import jsPDF from 'jspdf';
import 'jspdf-autotable';

export function exportStudentPdfReport(studentData) {
  const doc = new jsPDF();
  const { student, finalScore, finalTier, ruleScore, mlScore, breakdown = {}, metrics = {}, attendanceRecords = [], marksRecords = [], attemptHistory = [], feeRecords = [], counsellingLogs = [] } = studentData;

  // Institute Header
  doc.setFillColor(30, 58, 95); // Deep Indigo #1E3A5F
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('THADOMAL SHAHANI ENGINEERING COLLEGE (TSEC)', 14, 13);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Bandra (W), Mumbai — Academic Monitoring & Early-Warning Dossier', 14, 20);
  doc.setFontSize(8);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 14, 26);

  // Student Profile Card Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, 38, 182, 34, 3, 3, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(student.name || 'Student Name', 20, 47);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Roll / PRN: ${student.student_id}`, 20, 54);
  doc.text(`Department: ${student.branch}`, 20, 60);
  doc.text(`Semester: Semester ${student.semester}`, 20, 66);

  doc.text(`Guardian: ${student.guardian_name || 'N/A'} (${student.guardian_phone || 'N/A'})`, 105, 54);
  doc.text(`Guardian Email: ${student.guardian_email || 'N/A'}`, 105, 60);
  doc.text(`Assigned Mentor: ${studentData.mentor ? studentData.mentor.name : 'Class Coordinator'}`, 105, 66);

  // Risk Tier Stamp
  const tierColor = finalTier === 'Critical' ? [239, 68, 68] : finalTier === 'High' ? [249, 115, 22] : finalTier === 'Medium' ? [245, 158, 11] : [34, 197, 94];
  doc.setFillColor(...tierColor);
  doc.roundedRect(148, 42, 42, 16, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`${finalTier.toUpperCase()} RISK`, 152, 50);
  doc.setFontSize(8);
  doc.text(`Score: ${finalScore}/100`, 152, 55);

  // Key Academic Metrics Table
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Telemetry & Explainability Breakdown', 14, 80);

  const breakdownRows = [
    ['Avg Attendance %', `${metrics.avgAttendance || 'N/A'}%`, breakdown.attendanceRiskPts ? `+${breakdown.attendanceRiskPts} pts penalty (Threshold: 65%)` : 'Compliant'],
    ['Active Backlogs', `${metrics.activeBacklogsCount || 0} subject(s)`, breakdown.backlogRiskPts ? `+${breakdown.backlogRiskPts} pts penalty` : 'No backlogs'],
    ['Fee Payment Status', `${metrics.feeDaysOverdue || 0} days overdue`, breakdown.feeRiskPts ? `+${breakdown.feeRiskPts} pts penalty` : 'Clear'],
    ['Internal Marks Trajectory', metrics.marksTrendText || 'Stable', breakdown.marksRiskPts ? `+${breakdown.marksRiskPts} pts penalty` : 'Normal'],
    ['Hybrid Model Synthesis', `Rule Score: ${ruleScore}/100 | ML Logistic: ${mlScore}/100`, `Weighted Synthesis = ${finalScore}/100`]
  ];

  doc.autoTable({
    startY: 84,
    head: [['Risk Dimension', 'Observed Value', 'Impact & Rule Assessment']],
    body: breakdownRows,
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 95], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 50, fontStyle: 'bold' },
      1: { cellWidth: 45 },
      2: { cellWidth: 87 }
    }
  });

  // Attendance & Backlogs History
  let nextY = doc.lastAutoTable.finalY + 8;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Academic Attendance & Attempt History', 14, nextY);

  const attSummary = attendanceRecords.map(a => `${a.month.split(' ')[0]}: ${a.attendance_percent}%`).join(' | ');
  const backlogSummary = attemptHistory.length > 0 ? attemptHistory.map(b => `${b.subject} (Sem ${b.semester}): ${b.status}`).join('; ') : 'No prior backlogs recorded';

  doc.autoTable({
    startY: nextY + 4,
    head: [['Record Category', 'Details']],
    body: [
      ['6-Month Attendance', attSummary || 'No attendance records logged'],
      ['Subject Backlog Register', backlogSummary]
    ],
    theme: 'grid',
    headStyles: { fillColor: [71, 85, 105], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 }
  });

  // Counselling Intervention Timeline
  nextY = doc.lastAutoTable.finalY + 8;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('3. Mentor Counselling Actions & Action Plans', 14, nextY);

  const counselRows = counsellingLogs.length > 0
    ? counsellingLogs.map(c => [
        c.timestamp ? c.timestamp.split(' ')[0] : 'Recent',
        c.status,
        c.mentor_name || 'Assigned Mentor',
        c.note,
        c.action_plan || 'Regular follow-up'
      ])
    : [['-', 'Pending', 'Academic Mentor', 'No formal session conducted yet. Early-warning alert active.', 'Schedule initial student-guardian consultation.']];

  doc.autoTable({
    startY: nextY + 4,
    head: [['Date', 'Status', 'Mentor', 'Observations / Notes', 'Action Plan']],
    body: counselRows,
    theme: 'grid',
    headStyles: { fillColor: [15, 163, 163], textColor: 255, fontSize: 8.5 },
    bodyStyles: { fontSize: 7.5 }
  });

  // Sign-off block
  const footerY = doc.lastAutoTable.finalY + 16;
  if (footerY < 270) {
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('_________________________________', 20, footerY);
    doc.text('Faculty Mentor Signature', 20, footerY + 5);

    doc.text('_________________________________', 130, footerY);
    doc.text('Head of Department / Dean Signature', 130, footerY + 5);
  }

  doc.save(`TSEC_Dossier_${student.student_id}_${student.name.replace(/\s+/g, '_')}.pdf`);
}

export function exportBatchClassReport(branchStats, criticalStudents) {
  const doc = new jsPDF();

  // Header
  doc.setFillColor(30, 58, 95);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('TSEC SENTINEL — INSTITUTION-WIDE RISK & ATTRITION REPORT', 14, 12);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Academic Year 2026 | Generated on: ${new Date().toLocaleDateString('en-IN')}`, 14, 20);

  // Branch Summary Table
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Department-Wise Risk Distribution', 14, 38);

  const branchRows = branchStats.map(b => [
    b.branch,
    b.total_students,
    b.low_count || 0,
    b.medium_count || 0,
    b.high_count || 0,
    b.critical_count || 0,
    `${b.at_risk_pct}%`,
    `${b.avg_risk_score}/100`
  ]);

  doc.autoTable({
    startY: 42,
    head: [['Branch', 'Total Students', 'Low Risk', 'Med Risk', 'High Risk', 'Critical', 'At-Risk %', 'Avg Risk Score']],
    body: branchRows,
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 95], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 }
  });

  // Critical Priority Student Action List
  const nextY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Priority Intervention Roster (Critical Students)', 14, nextY);

  const critRows = criticalStudents.map(s => [
    s.student_id,
    s.name,
    s.branch,
    `Sem ${s.semester}`,
    `${s.final_score}/100`,
    `${s.avg_attendance}%`,
    `${s.active_backlogs} backlogs`,
    s.counselling_status || 'Pending'
  ]);

  doc.autoTable({
    startY: nextY + 4,
    head: [['Roll / PRN', 'Student Name', 'Branch', 'Sem', 'Risk Score', 'Attendance', 'Backlogs', 'Status']],
    body: critRows,
    theme: 'grid',
    headStyles: { fillColor: [239, 68, 68], fontSize: 8.5 },
    bodyStyles: { fontSize: 7.5 }
  });

  doc.save(`TSEC_Sentinel_Institutional_Risk_Report_${new Date().toISOString().split('T')[0]}.pdf`);
}
