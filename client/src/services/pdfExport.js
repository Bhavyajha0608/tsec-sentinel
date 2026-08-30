import jsPDF from 'jspdf';
import 'jspdf-autotable';

export function exportStudentReport(studentData) {
  const { student, mentor, riskScore, attendanceRecords = [], marksRecords = [], attemptHistory = [], feeRecords = [], counsellingLogs = [] } = studentData;
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(30, 58, 95); // TSEC Navy
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('THADOMAL SHAHANI ENGINEERING COLLEGE (TSEC)', 14, 15);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('SENTINEL: AI-Assisted Early Intervention & Student Counselling Dossier', 14, 23);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, 14, 29);

  // Student Profile Card
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 42, 182, 38, 3, 3, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(student.name, 20, 52);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Roll No / PRN: ${student.student_id}`, 20, 60);
  doc.text(`Branch: ${student.branch} | Semester: ${student.semester}`, 20, 67);
  doc.text(`Assigned Mentor: ${mentor ? mentor.name : 'Class Coordinator'}`, 20, 74);

  // Risk Score Box
  const tier = riskScore?.final_tier || 'Low';
  let tierColor = [34, 197, 94]; // Green
  if (tier === 'Critical') tierColor = [239, 68, 68];
  else if (tier === 'High') tierColor = [249, 115, 22];
  else if (tier === 'Medium') tierColor = [234, 179, 8];

  doc.setFillColor(...tierColor);
  doc.roundedRect(138, 48, 52, 26, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`${tier.toUpperCase()} RISK`, 144, 58);
  doc.setFontSize(15);
  doc.text(`${riskScore?.final_score || 0} / 100`, 144, 68);

  let currentY = 88;

  // Key Risk Factors & Explainability
  doc.setTextColor(30, 58, 95);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. AI Explainability & Risk Diagnostic Breakdown', 14, currentY);
  currentY += 6;

  const breakdown = riskScore?.breakdown || {};
  const factorRows = [
    ['Attendance Performance', breakdown.attendance?.currentValue || '-', `${breakdown.attendance?.percentageContribution || 0}%`, breakdown.attendance?.explanation || 'Normal'],
    ['Backlogs & Attempts', breakdown.backlogs?.currentValue || '-', `${breakdown.backlogs?.percentageContribution || 0}%`, breakdown.backlogs?.explanation || 'No backlogs'],
    ['Fee Payment Status', breakdown.fees?.currentValue || '-', `${breakdown.fees?.percentageContribution || 0}%`, breakdown.fees?.explanation || 'Fees clear'],
    ['Academic Progression Slope', breakdown.academicTrend?.currentValue || '-', `${breakdown.academicTrend?.percentageContribution || 0}%`, breakdown.academicTrend?.explanation || 'Steady']
  ];

  doc.autoTable({
    startY: currentY,
    head: [['Risk Dimension', 'Recorded Metric', 'Factor Impact', 'AI Observation']],
    body: factorRows,
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 8.5 },
    theme: 'grid',
    margin: { left: 14, right: 14 }
  });

  currentY = doc.lastAutoTable.finalY + 10;

  // Monthly Attendance Table
  doc.text('2. Six-Month Attendance History', 14, currentY);
  currentY += 4;

  const attRows = attendanceRecords.map(a => [a.month, `${a.attendance_percent}%`, a.attendance_percent < 65 ? 'Below Cutoff (Action Required)' : 'Satisfactory']);

  doc.autoTable({
    startY: currentY,
    head: [['Month', 'Attendance Percentage', 'Status']],
    body: attRows.length > 0 ? attRows : [['No attendance records logged', '-', '-']],
    headStyles: { fillColor: [15, 163, 163], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    theme: 'striped',
    margin: { left: 14, right: 14 }
  });

  currentY = doc.lastAutoTable.finalY + 10;

  // Test Marks Table
  if (currentY > 230) {
    doc.addPage();
    currentY = 20;
  }

  doc.text('3. Assessment Scores & Test Marks Progression', 14, currentY);
  currentY += 4;

  const marksRows = marksRecords.map(m => [m.subject, m.test_name, `${m.marks_obtained} / ${m.max_marks || 100}`, m.test_date || '-']);

  doc.autoTable({
    startY: currentY,
    head: [['Subject', 'Test Name', 'Score', 'Date']],
    body: marksRows.length > 0 ? marksRows : [['No test records logged', '-', '-', '-']],
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    theme: 'grid',
    margin: { left: 14, right: 14 }
  });

  currentY = doc.lastAutoTable.finalY + 10;

  // Counselling Timeline
  if (currentY > 230) {
    doc.addPage();
    currentY = 20;
  }

  doc.text('4. Mentor Counselling & Intervention Action Log', 14, currentY);
  currentY += 4;

  const logRows = counsellingLogs.map(c => [
    c.timestamp ? new Date(c.timestamp).toLocaleDateString() : '-',
    c.mentor_name || 'Mentor',
    c.status,
    c.note,
    c.action_plan || '-'
  ]);

  doc.autoTable({
    startY: currentY,
    head: [['Date', 'Mentor', 'Status', 'Intervention Notes', 'Action Plan']],
    body: logRows.length > 0 ? logRows : [['No counselling meetings recorded yet', '-', 'Pending', 'Initial check-in recommended', 'Schedule 1-on-1']],
    headStyles: { fillColor: [71, 85, 105], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    theme: 'grid',
    margin: { left: 14, right: 14 }
  });

  // Footer Signatures
  const finalY = doc.lastAutoTable.finalY + 16;
  if (finalY < 270) {
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('_____________________________', 20, finalY);
    doc.text('Mentor / Coordinator Signature', 20, finalY + 5);

    doc.text('_____________________________', 130, finalY);
    doc.text('Head of Department / Dean Signature', 130, finalY + 5);
  }

  doc.save(`TSEC_Sentinel_${student.student_id}_Dossier.pdf`);
}

export function exportBatchReport(students, branchName = 'All Branches') {
  const doc = new jsPDF('landscape');

  doc.setFillColor(30, 58, 95);
  doc.rect(0, 0, 297, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`TSEC SENTINEL — ACADEMIC RISK & ATTRITION MONITORING REPORT`, 14, 12);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Cohort / Filter: ${branchName} | Total Records: ${students.length} | Generated: ${new Date().toLocaleString()}`, 14, 20);

  const rows = students.map(s => [
    s.student_id,
    s.name,
    s.branch,
    `Sem ${s.semester}`,
    s.final_tier,
    `${s.final_score}/100`,
    `${s.avg_attendance}%`,
    s.active_backlogs,
    s.unpaid_fees > 0 ? `Rs. ${s.unpaid_fees}` : 'Clear',
    s.counselling_status
  ]);

  doc.autoTable({
    startY: 34,
    head: [['Roll No', 'Name', 'Branch', 'Sem', 'Risk Tier', 'Risk Score', 'Avg Attendance', 'Backlogs', 'Fee Status', 'Counselling Status']],
    body: rows,
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    didParseCell: function(data) {
      if (data.section === 'body' && data.column.index === 4) {
        const val = data.cell.raw;
        if (val === 'Critical') data.cell.styles.textColor = [239, 68, 68];
        else if (val === 'High') data.cell.styles.textColor = [249, 115, 22];
        else if (val === 'Medium') data.cell.styles.textColor = [234, 179, 8];
        else data.cell.styles.textColor = [34, 197, 94];
        data.cell.styles.fontStyle = 'bold';
      }
    },
    theme: 'striped',
    margin: { left: 14, right: 14 }
  });

  doc.save(`TSEC_Sentinel_Risk_Report_${branchName.replace(/\s+/g, '_')}.pdf`);
}
