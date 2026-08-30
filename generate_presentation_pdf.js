const { jsPDF } = require('./client/node_modules/jspdf');
require('./client/node_modules/jspdf-autotable');
const fs = require('fs');
const path = require('path');

const doc = new jsPDF({
  orientation: 'landscape',
  unit: 'mm',
  format: 'a4'
});

const pageWidth = 297;
const pageHeight = 210;

// Helper: Slide Header
function drawSlideHeader(doc, slideNum, category, title, subtitle) {
  // Top Banner
  doc.setFillColor(30, 58, 95); // Deep TSEC Navy
  doc.rect(0, 0, pageWidth, 26, 'F');

  // Accent Line
  doc.setFillColor(15, 163, 163); // Teal Accent
  doc.rect(0, 26, pageWidth, 2, 'F');

  // Slide Number Pill
  doc.setFillColor(15, 163, 163);
  doc.roundedRect(12, 6, 18, 14, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`0${slideNum}`.slice(-2), 17, 15);

  // Title & Category
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(153, 226, 226);
  doc.text(`TSEC SENTINEL  |  ${category.toUpperCase()}`, 36, 11);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(title, 36, 20);

  // Footer
  doc.setFillColor(241, 245, 249);
  doc.rect(0, pageHeight - 10, pageWidth, 10, 'F');
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Thadomal Shahani Engineering College (TSEC), Mumbai  •  AI-Based Early-Warning & Student Welfare Dashboard', 14, pageHeight - 3.5);
  doc.text(`Slide ${slideNum} of 10`, pageWidth - 32, pageHeight - 3.5);
}

// ----------------------------------------------------
// SLIDE 1: Title & Executive Vision
// ----------------------------------------------------
doc.setFillColor(15, 29, 48); // Dark Navy BG
doc.rect(0, 0, pageWidth, pageHeight, 'F');

// Top Accent
doc.setFillColor(15, 163, 163);
doc.rect(0, 0, pageWidth, 5, 'F');

// Center Logo Pill
doc.setFillColor(30, 58, 95);
doc.roundedRect(14, 22, 54, 10, 2, 2, 'F');
doc.setTextColor(153, 226, 226);
doc.setFontSize(8.5);
doc.setFont('helvetica', 'bold');
doc.text('INSTITUTIONAL AI PLATFORM', 18, 28.5);

// Main Title
doc.setTextColor(255, 255, 255);
doc.setFontSize(26);
doc.setFont('helvetica', 'bold');
doc.text('TSEC SENTINEL', 14, 46);

doc.setFontSize(16);
doc.setTextColor(15, 163, 163);
doc.text('AI-Based Drop-Out Prediction & Counselling Dashboard', 14, 56);

doc.setFontSize(10.5);
doc.setFont('helvetica', 'normal');
doc.setTextColor(203, 213, 225);
doc.text('Built for Thadomal Shahani Engineering College (TSEC), Bandra (W), Mumbai', 14, 65);

// 4 Feature Value Pillars
const pillars = [
  { title: '1. Multi-Source Fusion', desc: 'Fuses Attendance, Tests, KT Backlogs & Fees into unified student PRN schema.' },
  { title: '2. Hybrid Risk Engine', desc: '60% Transparent Rule Engine + 40% Calibrated Logistic ML with SHAP Explainability.' },
  { title: '3. What-If Simulator', desc: 'Predictive sensitivity sliders forecasting risk reduction during live counselling.' },
  { title: '4. Bilingual Parent Alerts', desc: 'Automated English & Hindi alerts dispatched via SMS/Email to mentors & guardians.' }
];

pillars.forEach((p, idx) => {
  const x = 14 + (idx * 67);
  const y = 84;
  doc.setFillColor(30, 58, 95);
  doc.roundedRect(x, y, 64, 88, 3, 3, 'F');
  
  doc.setFillColor(15, 163, 163);
  doc.roundedRect(x, y, 64, 7, 2, 2, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(p.title, x + 4, y + 16);
  
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  const splitText = doc.splitTextToSize(p.desc, 56);
  doc.text(splitText, x + 4, y + 26);
});

// Slide 1 Footer
doc.setTextColor(148, 163, 184);
doc.setFontSize(8.5);
doc.text('Developed for Hackathon & Academic Leadership Review  •  Live at http://localhost:5000', 14, pageHeight - 12);

// ----------------------------------------------------
// SLIDE 2: The Core Problem & Fragmented Data Silos
// ----------------------------------------------------
doc.addPage();
drawSlideHeader(doc, 2, 'Problem Statement', 'The Challenge of Fragmented Data Silos in Engineering Education');

doc.setTextColor(15, 23, 42);
doc.setFontSize(10);
doc.setFont('helvetica', 'normal');
doc.text('Engineering departments track student welfare metrics in isolated spreadsheets, leaving mentors blind to compounded risk factors until term end.', 14, 35);

doc.autoTable({
  startY: 42,
  head: [['Departmental Silo', 'Tracked Institutional Metric', 'Critical Blindspot & Consequence']],
  body: [
    ['Attendance Cell', 'Monthly lecture percentage (cutoff 65%)', 'No visibility if low attendance is accompanied by academic failure or fee distress.'],
    ['Exam Cell', 'Internal test marks (UT1, UT2, Prelims)', 'Consecutive score declines remain unnoticed until university submission lists are published.'],
    ['Academic Office', 'KT backlog and re-attempt history', 'Multiple re-attempts tracked separately from current semester attendance patterns.'],
    ['Accounts Dept.', 'Tuition fee ledgers & overdue days', 'Pending fee dues (severe financial stress indicators) are disconnected from academic mentoring.']
  ],
  headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
  bodyStyles: { fontSize: 8.5, textColor: [51, 65, 85] },
  alternateRowStyles: { fillColor: [248, 250, 252] },
  theme: 'grid',
  margin: { left: 14, right: 14 }
});

// Impact Callout Box
const boxY = doc.lastAutoTable.finalY + 8;
doc.setFillColor(254, 242, 242);
doc.setDrawColor(254, 202, 202);
doc.roundedRect(14, boxY, pageWidth - 28, 38, 3, 3, 'FD');

doc.setTextColor(185, 28, 28);
doc.setFontSize(10);
doc.setFont('helvetica', 'bold');
doc.text('⚠️ The Cost of Inaction & Delayed Intervention:', 20, boxY + 8);

doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.setTextColor(127, 29, 29);
doc.text('• Mentors only discover a student\'s distress after they accumulate critical backlogs (Year Down) or discontinue studies.', 20, boxY + 16);
doc.text('• Parents are informed only after statutory detention lists are sealed, causing panic and distress.', 20, boxY + 23);
doc.text('• TSEC Sentinel converts this reactive cycle into early, non-disruptive, supportive intervention weeks in advance.', 20, boxY + 30);

// ----------------------------------------------------
// SLIDE 3: Multi-Source Data Ingestion & Fusion Layer
// ----------------------------------------------------
doc.addPage();
drawSlideHeader(doc, 3, 'System Architecture', 'Cross-Departmental Spreadsheet Ingestion & Data Fusion Layer');

doc.setTextColor(51, 65, 85);
doc.setFontSize(9.5);
doc.text('Sentinel ingests raw CSV and XLSX spreadsheets from all 4 departments and normalizes them onto a unified student schema.', 14, 35);

const ingPillars = [
  { title: '1. Raw Files Drop', desc: 'Drag-and-drop 4 spreadsheets (Attendance, UT Marks, KT Attempts, Fee Ledgers) in browser.', color: [30, 58, 95] },
  { title: '2. Fuzzy Header Match', desc: 'Auto-maps synonym columns (PRN, RollNo, Marks, KT Status, Due Days) automatically.', color: [15, 163, 163] },
  { title: '3. Preview & Verify', desc: 'Live modal displays sample parsed rows and allows coordinator mapping confirmation.', color: [234, 179, 8] },
  { title: '4. AI Fusion Engine', desc: 'Merges multi-stream data into unified SQLite / Supabase Cloud student risk profiles.', color: [34, 197, 94] }
];

ingPillars.forEach((p, idx) => {
  const x = 14 + (idx * 67);
  const y = 42;
  doc.setFillColor(...p.color);
  doc.roundedRect(x, y, 64, 45, 3, 3, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.text(p.title, x + 4, y + 10);
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  const txt = doc.splitTextToSize(p.desc, 56);
  doc.text(txt, x + 4, y + 20);
});

// Schema Unified Table
doc.autoTable({
  startY: 95,
  head: [['Unified Entity Schema', 'Primary Key / Anchor', 'Fused Metric Stream', 'Update Frequency']],
  body: [
    ['students', 'student_id (e.g. TSEC2023CS001)', 'Student Name, Branch, Semester, Mentor, Parent Contacts', 'Annual / Enrollment'],
    ['attendance_records', 'student_id + month', 'Monthly Lecture & Practical Attendance Percentage', 'Monthly Upload'],
    ['marks_records', 'student_id + test_name + subject', 'Assessment Marks Scored vs Max Marks (UT1, UT2, Prelim)', 'Per Unit Test Cycle'],
    ['attempt_history', 'student_id + subject', 'KT Backlog Attempt Count, Pass/Fail Status, Semester', 'Per Exam Session'],
    ['fee_records', 'student_id + due_date', 'Tuition Fee Due, Days Overdue, Payment Status', 'Term Payment Cycles']
  ],
  headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
  bodyStyles: { fontSize: 8 },
  theme: 'grid',
  margin: { left: 14, right: 14 }
});

// ----------------------------------------------------
// SLIDE 4: Transparent Hybrid Risk Engine
// ----------------------------------------------------
doc.addPage();
drawSlideHeader(doc, 4, 'Scoring Algorithm', 'Transparent Hybrid Risk Engine: Rule-Based Logic + Calibrated ML');

doc.setTextColor(15, 23, 42);
doc.setFontSize(9.5);
doc.text('To avoid algorithmic bias, Sentinel combines a 60% Rule-Based Penalty Model with a 40% Calibrated Logistic Regression ML Model.', 14, 35);

// Formula Box
doc.setFillColor(240, 253, 250);
doc.setDrawColor(15, 163, 163);
doc.roundedRect(14, 40, pageWidth - 28, 14, 2, 2, 'FD');
doc.setTextColor(13, 148, 136);
doc.setFont('helvetica', 'bold');
doc.setFontSize(10);
doc.text('Final Risk Score (0-100) = 0.60 x (Rule-Based Score) + 0.40 x (Machine Learning Dropout Probability)', 20, 49);

doc.autoTable({
  startY: 58,
  head: [['Risk Dimension', 'Configurable Weight', 'Algorithm Penalty Logic', 'Default Threshold']],
  body: [
    ['Attendance Deficit', '30 Points (Max)', 'Progressive penalty when 6-month avg attendance drops below statutory cutoff.', 'Cutoff: 65% Attendance'],
    ['KT Backlog Re-attempts', '12 Pts / Backlog', 'Additive multiplier for each active failed subject + penalty for repeat attempts.', 'Penalty per active paper'],
    ['Tuition Fee Overdue', '20 Points (Max)', 'Overdue penalty applied when days overdue exceeds grace period threshold.', 'Grace Cutoff: 30 Days Late'],
    ['Marks Decline Slope', '25 Points (Max)', 'Penalizes sub-par test average (<40%) and consecutive falling unit test slopes.', 'Slope over UT1 -> UT2 -> Prelim'],
    ['Calibrated ML Model', '40% Overall Weight', 'Multivariate Logistic Regression z = w0 + sum(wi * xi) with sigmoid probability.', 'Trained on cohort features']
  ],
  headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
  bodyStyles: { fontSize: 8 },
  theme: 'grid',
  margin: { left: 14, right: 14 }
});

// Risk Tier Cards
const tiersY = doc.lastAutoTable.finalY + 6;
const tierCards = [
  { name: 'LOW RISK', score: '0 - 30 pts', color: [34, 197, 94], desc: 'Academically healthy; routine monitoring.' },
  { name: 'MEDIUM RISK', score: '31 - 55 pts', color: [234, 179, 8], desc: 'Warning zone; weekly coordinator review.' },
  { name: 'HIGH RISK', score: '56 - 75 pts', color: [249, 115, 22], desc: 'Significant stress; proactive mentor 1-on-1.' },
  { name: 'CRITICAL RISK', score: '76 - 100 pts', color: [239, 68, 68], desc: 'Immediate dropout hazard; emergency counselling.' }
];

tierCards.forEach((tc, idx) => {
  const x = 14 + (idx * 67);
  doc.setFillColor(...tc.color);
  doc.roundedRect(x, tiersY, 64, 22, 2, 2, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(tc.name, x + 4, tiersY + 6);
  
  doc.setFontSize(11);
  doc.text(tc.score, x + 4, tiersY + 12);
  
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.text(tc.desc, x + 4, tiersY + 18);
});

// ----------------------------------------------------
// SLIDE 5: Live Cohort Analytics & Dataset Breakdown
// ----------------------------------------------------
doc.addPage();
drawSlideHeader(doc, 5, 'Live Data Analysis', 'Live 150-Student TSEC Cohort Breakdown & Risk Distribution');

// 4 Top Metric KPI Blocks
const kpiBlocks = [
  { title: 'Total Students', val: '150', sub: 'Across 4 Departments', color: [30, 58, 95] },
  { title: 'At-Risk Ratio', val: '21.3%', sub: '32 High + Critical Cases', color: [249, 115, 22] },
  { title: 'Avg Attendance', val: '78.3%', sub: 'College Minimum: 65%', color: [15, 163, 163] },
  { title: 'Pending Tuition Due', val: 'Rs. 19,00,000', sub: 'Overdue accounts ledger', color: [239, 68, 68] }
];

kpiBlocks.forEach((k, idx) => {
  const x = 14 + (idx * 67);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(x, 34, 64, 24, 2, 2, 'FD');
  
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text(k.title.toUpperCase(), x + 4, 40);
  
  doc.setTextColor(...k.color);
  doc.setFontSize(14);
  doc.text(k.val, x + 4, 49);
  
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.text(k.sub, x + 4, 55);
});

// Department Breakdown Table
doc.autoTable({
  startY: 64,
  head: [['Department / Branch', 'Total Students', 'Avg Risk Score', 'Avg Attendance', 'Critical Tier', 'High Tier', 'Medium Tier', 'Low Tier']],
  body: [
    ['Computer Engineering', '45 Students', '31.2 / 100', '82.4%', '4 Cases', '7 Cases', '3 Cases', '31 Cases'],
    ['Information Technology', '40 Students', '29.8 / 100', '80.1%', '2 Cases', '6 Cases', '2 Cases', '30 Cases'],
    ['EXTC Engineering', '35 Students', '34.5 / 100', '76.8%', '2 Cases', '5 Cases', '2 Cases', '26 Cases'],
    ['Mechanical Engineering', '30 Students', '38.2 / 100', '72.1%', '1 Case', '5 Cases', '2 Cases', '22 Cases'],
    ['INSTITUTE TOTALS', '150 Students', '32.8 / 100', '78.3%', '9 Critical (6%)', '23 High (15%)', '9 Medium (6%)', '109 Low (73%)']
  ],
  headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
  bodyStyles: { fontSize: 8 },
  didParseCell: function(data) {
    if (data.row.index === 4) {
      data.cell.styles.fontStyle = 'bold';
      data.cell.styles.fillColor = [240, 253, 250];
      data.cell.styles.textColor = [15, 118, 110];
    }
  },
  theme: 'striped',
  margin: { left: 14, right: 14 }
});

// Secondary Insight Box
const insightY = doc.lastAutoTable.finalY + 6;
doc.setFillColor(241, 245, 249);
doc.roundedRect(14, insightY, pageWidth - 28, 22, 2, 2, 'F');
doc.setTextColor(30, 58, 95);
doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.text('Key Observations from Live Data:', 20, insightY + 6);

doc.setFont('helvetica', 'normal');
doc.setTextColor(71, 85, 105);
doc.setFontSize(8);
doc.text('• Mechanical Engineering exhibits the highest average risk score (38.2/100) and lowest average attendance (72.1%).', 20, insightY + 12);
doc.text('• Computer Engineering contains the highest concentration of critical cases (4) driven by 3 active mathematical backlog papers.', 20, insightY + 18);

// ----------------------------------------------------
// SLIDE 6: Urgent Watchlist & SHAP Explainability
// ----------------------------------------------------
doc.addPage();
drawSlideHeader(doc, 6, 'Student Diagnostics', 'Urgent Intervention Watchlist & SHAP Explainability Breakdown');

doc.autoTable({
  startY: 34,
  head: [['PRN / Roll No', 'Student Name', 'Branch & Sem', 'Risk Score & Tier', 'Attendance %', 'Active KTs', 'Unpaid Fees', 'Counselling Status']],
  body: [
    ['TSEC2023CS009', 'Gauri Deshmukh', 'Computer Engg (Sem 5)', '97.5 (CRITICAL)', '39.2% (Deficit)', '3 Backlogs', 'Rs. 95,000 (65d late)', 'Flagged'],
    ['TSEC2023CS007', 'Aaditi Tambe', 'Computer Engg (Sem 5)', '96.9 (CRITICAL)', '41.5% (Deficit)', '3 Backlogs', 'Rs. 95,000 (65d late)', 'Contacted'],
    ['TSEC2023CS003', 'Ishan Kamble', 'Computer Engg (Sem 3)', '96.8 (CRITICAL)', '44.0% (Deficit)', '3 Backlogs', 'Rs. 95,000 (65d late)', 'Scheduled'],
    ['TSEC2023CS001', 'Amit Gidwani', 'Computer Engg (Sem 5)', '96.6 (CRITICAL)', '54.2% (Deficit)', '2 Backlogs', 'Rs. 75,000 (55d late)', 'Contacted']
  ],
  headStyles: { fillColor: [239, 68, 68], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
  bodyStyles: { fontSize: 8 },
  theme: 'grid',
  margin: { left: 14, right: 14 }
});

// Explainability Detail Card
const shapY = doc.lastAutoTable.finalY + 8;
doc.setFillColor(248, 250, 252);
doc.setDrawColor(226, 232, 240);
doc.roundedRect(14, shapY, pageWidth - 28, 54, 3, 3, 'FD');

doc.setTextColor(30, 58, 95);
doc.setFont('helvetica', 'bold');
doc.setFontSize(10);
doc.text('Case Study: Amit Gidwani (TSEC2023CS001) — AI Factor Diagnostic Breakdown', 20, shapY + 8);

const factors = [
  { name: '1. Attendance Deficit (35% Contribution)', desc: 'Current 6-month average is 54.2% (10.8% below Mumbai University statutory threshold of 65%). Penalty: +28.5 risk pts.' },
  { name: '2. Active Backlog Papers (30% Contribution)', desc: '2 active backlog attempts in Engineering Mathematics III and Discrete Structures. Penalty: +24.0 risk pts.' },
  { name: '3. Tuition Fee Overdue (20% Contribution)', desc: 'Term tuition installment overdue by 55 days (Rs. 75,000 pending). Penalty: +16.0 risk pts.' },
  { name: '4. Academic Decline Slope (15% Contribution)', desc: 'Consecutive internal assessment marks dropped from 75% in UT1 to 54% in UT2 to 32% in Prelims (-43% slope).' }
];

factors.forEach((f, idx) => {
  doc.setTextColor(15, 118, 110);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(f.name, 20, shapY + 18 + (idx * 9));
  
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(f.desc, 90, shapY + 18 + (idx * 9));
});

// ----------------------------------------------------
// SLIDE 7: The "What-If" Intervention Simulator
// ----------------------------------------------------
doc.addPage();
drawSlideHeader(doc, 7, 'Predictive Tool', 'The "What-If" Intervention Simulator: Real-Time Remedial Forecasting');

doc.setTextColor(51, 65, 85);
doc.setFontSize(9.5);
doc.text('Mentors use real-time interactive sliders during 1-on-1 sessions to demonstrate how concrete student efforts will lower risk scores.', 14, 35);

// Before vs After Simulation Table
doc.autoTable({
  startY: 42,
  head: [['Intervention Metric Dimension', 'Original Baseline (Critical)', 'Targeted Remedial Action', 'Simulated Outcome (Improved)']],
  body: [
    ['Attendance Target', '54.2% Attendance (Critical Penalty)', 'Student attends morning remedial classes -> 78.0%', 'Attendance Deficit Penalty drops to 0.0 pts'],
    ['KT Backlogs Cleared', '2 Active Backlog Papers', 'Student completes remedial tutorials & clears 1 paper', 'Backlog Risk Penalty drops from 24 pts -> 12 pts'],
    ['Tuition Fee Status', '55 Days Overdue (Rs. 75,000)', 'Family approves 2-part fee extension roadmap', 'Fee Overdue Penalty drops to 0.0 pts'],
    ['Test Marks Projection', '32.0% Recent Assessment Score', 'Target score of 65.0% on upcoming Semester Prelims', 'Marks Progression Slope stabilizes to Normal'],
    ['SYNTHESIZED RISK TIER', '96.6 / 100 (CRITICAL RISK)', 'Multi-factor intervention plan signed by student', '38.2 / 100 (MEDIUM RISK ➔ LOW)']
  ],
  headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
  bodyStyles: { fontSize: 8 },
  didParseCell: function(data) {
    if (data.row.index === 4) {
      data.cell.styles.fontStyle = 'bold';
      data.cell.styles.fillColor = [236, 253, 245];
      data.cell.styles.textColor = [5, 150, 105];
    }
  },
  theme: 'grid',
  margin: { left: 14, right: 14 }
});

// Callout
const simY = doc.lastAutoTable.finalY + 8;
doc.setFillColor(240, 253, 250);
doc.setDrawColor(15, 163, 163);
doc.roundedRect(14, simY, pageWidth - 28, 30, 2, 2, 'FD');

doc.setTextColor(13, 148, 136);
doc.setFont('helvetica', 'bold');
doc.setFontSize(9.5);
doc.text('Key Advantage for Academic Mentors & Counsellors:', 20, simY + 8);

doc.setTextColor(51, 65, 85);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.text('• Provides empirical proof to the student that their situation is fully recoverable with specific targets.', 20, simY + 16);
doc.text('• Replaces vague advice ("study harder") with measurable milestones ("attendance > 75%, clear Math backlog").', 20, simY + 23);

// ----------------------------------------------------
// SLIDE 8: Closed-Loop Counselling & Bilingual Alerts
// ----------------------------------------------------
doc.addPage();
drawSlideHeader(doc, 8, 'Intervention Workflow', 'Closed-Loop Counselling Tracker & Automated Bilingual Outreach');

// 4 Lifecycle Stages
const stages = [
  { title: '1. Flagged', desc: 'AI engine auto-flags student crossing > 55 risk pts.', color: [239, 68, 68] },
  { title: '2. Contacted', desc: 'Mentor initiates phone check-in and records initial notes.', color: [249, 115, 22] },
  { title: '3. Scheduled', desc: 'In-person meeting scheduled with student, parent & HOD.', color: [59, 130, 246] },
  { title: '4. Resolved', desc: 'Remedial roadmap approved & student attendance normalized.', color: [34, 197, 94] }
];

stages.forEach((st, idx) => {
  const x = 14 + (idx * 67);
  doc.setFillColor(...st.color);
  doc.roundedRect(x, 34, 64, 30, 2, 2, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(st.title, x + 4, 44);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const txt = doc.splitTextToSize(st.desc, 56);
  doc.text(txt, x + 4, 52);
});

// Bilingual Templates Box
doc.setFillColor(248, 250, 252);
doc.setDrawColor(226, 232, 240);
doc.roundedRect(14, 72, pageWidth - 28, 70, 3, 3, 'FD');

doc.setTextColor(30, 58, 95);
doc.setFont('helvetica', 'bold');
doc.setFontSize(10);
doc.text('Automated Bilingual Parent Outreach Dispatcher (English & Hindi)', 20, 80);

doc.setTextColor(15, 118, 110);
doc.setFontSize(8.5);
doc.text('English SMS / Email Template:', 20, 88);

doc.setTextColor(51, 65, 85);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
const enMsg = '"Dear Parent/Guardian, Thadomal Shahani Engineering College (TSEC) Student Welfare Committee requests a brief supportive academic counselling session regarding Amit Gidwani\'s attendance and internal test progress. Please contact the mentor at your earliest convenience."';
doc.text(doc.splitTextToSize(enMsg, pageWidth - 48), 20, 94);

doc.setTextColor(15, 118, 110);
doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.text('Hindi Translation Template (अभिभावक सूचना):', 20, 112);

doc.setTextColor(51, 65, 85);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
const hiMsg = '"आदरणीय अभिभावक, थाडोमल शाहनी इंजीनियरिंग कॉलेज (TSEC) छात्र कल्याण समिति अमित गिडवानी की उपस्थिति और आंतरिक परीक्षा प्रगति के संबंध में एक संक्षिप्त शैक्षणिक परामर्श सत्र का अनुरोध करती है। कृपया जल्द से जल्द शिक्षक परामर्शदाता से संपर्क करें।"';
doc.text(doc.splitTextToSize(hiMsg, pageWidth - 48), 20, 118);

doc.setTextColor(100, 116, 139);
doc.setFontSize(7.5);
doc.text('• Sent via simulated dispatcher / live EmailJS with automated audit log and resend capabilities.', 20, 136);

// ----------------------------------------------------
// SLIDE 9: Admin Configurable Rule Engine
// ----------------------------------------------------
doc.addPage();
drawSlideHeader(doc, 9, 'Governance & Control', 'Admin Configurable Rule Engine & Live Impact Preview');

doc.autoTable({
  startY: 34,
  head: [['Rule Parameter', 'Default Institutional Value', 'Permitted Range', 'Admin Purpose']],
  body: [
    ['Attendance Cutoff Threshold', '65.0% Attendance', '50% to 80%', 'Statutory university minimum attendance requirement.'],
    ['Max Attendance Risk Weight', '30 Points', '10 to 50 pts', 'Governs the penalty multiplier for attendance deficit.'],
    ['Weight Per Active KT Backlog', '12 Pts / Backlog Paper', '5 to 25 pts', 'Severity assigned to un-cleared examination courses.'],
    ['Fee Overdue Grace Cutoff', '30 Days Overdue', '10 to 60 days', 'Grace duration before unpaid fees trigger risk points.'],
    ['Marks Decline Slope Weight', '25 Points', '10 to 40 pts', 'Sensitivity to consecutive falling internal assessment scores.'],
    ['Critical Tier Cutoff', '> 75.0 Points', '65 to 85 pts', 'Threshold that automatically dispatches emergency parent alerts.']
  ],
  headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
  bodyStyles: { fontSize: 8 },
  theme: 'grid',
  margin: { left: 14, right: 14 }
});

// Live Preview Box
const rBoxY = doc.lastAutoTable.finalY + 8;
doc.setFillColor(15, 23, 42);
doc.roundedRect(14, rBoxY, pageWidth - 28, 45, 3, 3, 'F');

doc.setTextColor(153, 226, 226);
doc.setFont('helvetica', 'bold');
doc.setFontSize(9.5);
doc.text('⚡ Live Impact Preview Engine (Zero Guesswork Before Saving):', 20, rBoxY + 8);

doc.setTextColor(203, 213, 225);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.text('• Whenever an administrator adjusts any slider (e.g. raising attendance threshold from 65% to 70%), the background simulation engine instantly recalculates all 150 student profiles in memory.', 20, rBoxY + 16);
doc.text('• The Live Preview Box displays the exact cohort migration delta before committing to database:', 20, rBoxY + 23);

doc.setTextColor(255, 255, 255);
doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.text('  - Low Tier: 109 -> 101 (-8 Shift)    |    Medium Tier: 9 -> 12 (+3 Shift)    |    High Tier: 23 -> 23    |    Critical Tier: 9 -> 14 (+5 Emergency Flags)', 20, rBoxY + 31);

doc.setTextColor(153, 226, 226);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.text('• Clicking "Save & Recompute All" saves policy and dispatches notifications only upon explicit confirmation.', 20, rBoxY + 39);

// ----------------------------------------------------
// SLIDE 10: Institutional Impact & Future Roadmap
// ----------------------------------------------------
doc.addPage();
drawSlideHeader(doc, 10, 'Summary & Roadmap', 'Institutional Value Proposition, Tech Stack & Next Horizons');

// Tech Stack Summary
doc.autoTable({
  startY: 34,
  head: [['Platform Layer', 'Technology Stack', 'Institutional Benefit']],
  body: [
    ['Frontend Client', 'React 18, Vite, Tailwind CSS, Recharts, Lucide Icons', 'Sub-second rendering, mobile responsive, dark/light theme.'],
    ['Backend & Scoring', 'Node.js, Express REST API, Multer, PapaParse, SheetJS', 'Zero-friction ingestion of existing college CSV and Excel sheets.'],
    ['Database Layer', 'Embedded SQLite (sql.js) + Supabase Cloud PostgreSQL', 'Zero-config local operation + 1-click cloud sync capability.'],
    ['Document Generation', 'jsPDF, jsPDF-AutoTable client-side PDF renderer', 'Instant 1-click download of printable student dossiers and batch reports.']
  ],
  headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
  bodyStyles: { fontSize: 8 },
  theme: 'striped',
  margin: { left: 14, right: 14 }
});

// Future Horizons Box
const fY = doc.lastAutoTable.finalY + 8;
doc.setFillColor(240, 253, 250);
doc.setDrawColor(15, 163, 163);
doc.roundedRect(14, fY, pageWidth - 28, 48, 3, 3, 'FD');

doc.setTextColor(13, 148, 136);
doc.setFont('helvetica', 'bold');
doc.setFontSize(10);
doc.text('🚀 Future Expansion Roadmap for TSEC:', 20, fY + 8);

const roadmaps = [
  '• Biometric Turnstile RFID Sync: Live daily gate attendance integration to flag consecutive absenteeism within 24 hours.',
  '• LLM Remedial Tutor Agent: Generates tailored weekly study timetables based on specific failed syllabus modules.',
  '• WhatsApp Business API Notification: Automated dispatch of student progress cards directly to parent WhatsApp numbers.',
  '• University Examination Result Ingestion: Automated parsing of Mumbai University gazette PDFs to log new KT backlogs instantly.'
];

roadmaps.forEach((r, idx) => {
  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(r, 20, fY + 18 + (idx * 7));
});

// Save to scratch directory and artifact directory
const outputPath1 = path.join(__dirname, 'TSEC_Sentinel_Presentation_Deck.pdf');
const outputPath2 = 'C:\\Users\\BHAVYA\\.gemini\\antigravity\\brain\\6e565a35-12e5-4f65-8c9e-26202e13ab22\\TSEC_Sentinel_Presentation_Deck.pdf';

const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
fs.writeFileSync(outputPath1, pdfBuffer);
fs.writeFileSync(outputPath2, pdfBuffer);

console.log('✓ Successfully generated 10-slide presentation PDF at:');
console.log('1.', outputPath1);
console.log('2.', outputPath2);
