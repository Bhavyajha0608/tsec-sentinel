# 🛡️ TSEC Sentinel — AI-Based Drop-Out Prediction & Counselling Dashboard
*(Built for Thadomal Shahani Engineering College — TSEC, Bandra West, Mumbai)*

### 🌐 Live Preview
* **Access the live web app here:** [https://tsec-sentinel-production.up.railway.app](https://tsec-sentinel-production.up.railway.app)
---

## 🌟 Overview & Problem Statement

Public technical institutes like **TSEC** often track academic attendance, internal test marks, KT backlog attempt history, and term tuition fee records in isolated departmental Excel sheets. Disconnected data sources mean that vulnerable students are only identified **after** failing a semester, accumulating multiple KTs, or discontinuing their engineering education.

**TSEC Sentinel** is a unified, explainable early-warning and welfare management platform. It fuses disparate spreadsheets, calculates a transparent **Hybrid Risk Score** (Rule-Based + Calibrated Logistic ML), provides mentors with an interactive **What-If Intervention Simulator**, auto-dispatches bilingual alerts (English and Hindi) to guardians, and tracks the complete 360-degree counselling lifecycle.

---

## 🚀 Key Features

1. **Spreadsheet Ingestion & Fuzzy Schema Mapping**:
   - Drag-and-drop ingestion for CSV and XLSX files across 4 streams: Monthly Attendance, Internal Test Marks, KT Attempt History, and Tuition Fee Ledgers.
   - Intelligent column synonym matching (`PRN`, `Roll No`, `Att %`, `KT Status`, `Due Days`) with a live confirmation preview table before fusion.
   - Built-in downloadable CSV sample templates for immediate testing.

2. **Transparent Hybrid Risk Engine**:
   - **Rule-Based Layer (60%)**: Transparent, configurable penalties for attendance deficit below cutoff (65%), active backlog count, fee overdue days, and negative test progression slopes.
   - **Machine Learning Layer (40%)**: Calibrated multivariate logistic regression producing probabilistic dropout scores.
   - **SHAP-Lite Explainability**: Factor contribution bar charts showing exactly *why* a student was flagged.

3. **What-If Intervention Simulator**:
   - Real-time sliders allowing mentors to simulate: *“If the student raises attendance to 75% and clears 1 math backlog, how much does risk drop?”*

4. **Automated Notification Dispatcher**:
   - Proactive alert triggers dispatched when a student crosses into High (Score > 55) or Critical (Score > 75) tiers.
   - In-app notification center, SMS and Email simulator, and dual-language templates (English and Hindi) for parent outreach.

5. **Configurable Rule Engine UI (Admin)**:
   - Live Impact Preview demonstrating how many students migrate across tiers *before* committing rule changes.

6. **Interactive Mentor Counselling Tracker**:
   - Full lifecycle management (`Flagged` -> `Contacted` -> `Scheduled` -> `Resolved`) with timestamped mentor meeting notes and remedial action plans.

7. **Exportable PDF Dossiers**:
   - One-click branded PDF Student Counseling Dossiers and Institute-Wide Batch Reports generated using `jsPDF` and `jspdf-autotable`.

8. **AI Guide & FAQ Assistant**:
   - Floating conversational assistant explaining scoring formulas, data fusion layers, and institutional guidelines.

---

## ⚡ 2-Minute Judge Demo Guide

1. **Sign In**:
   - Launch the app at `http://localhost:5000`.
   - Click the **Admin** preset (`admin / admin123`) or **Mentor** preset (`mentor / mentor123`).

2. **Load Realistic Sample Dataset**:
   - Click the **"Load Sample Dataset"** button in the header.
   - 150 realistic students across Computer, IT, EXTC, and Mechanical Engineering branches are populated with 6-month attendance, 3 internal tests, backlogs, and fee records.

3. **Explore Urgent Intervention Watchlist**:
   - On the Dashboard, review KPIs and click on any **Critical Risk** student (e.g. `TSEC2023CS001`).

4. **Test the What-If Simulator & SHAP Diagnostics**:
   - Inspect the **Factor Contribution Bar Chart** explaining the root cause.
   - Move the **Hypothetical Attendance** slider from 54% to 80% to see the risk tier drop live from **Critical** to **Medium**!

5. **Log a Counselling Session**:
   - Click **"Log Counselling Session"**, add intervention notes, select status `Contacted`, and observe the timeline update.
   - Click **"Download PDF Dossier"** to inspect the printable PDF report.

6. **Test Rule Engine (Admin Only)**:
   - Navigate to **Rule Configuration**, change the Attendance threshold slider, observe the **Live Impact Preview** box shift numbers in real time, and click **Save & Recompute All**.

7. **Test Spreadsheet Ingestion**:
   - Navigate to **Data Ingestion**, click **"Download All 4 Templates"**, drop a sample CSV, inspect the auto-detected column mappings, and click **"Fuse & Recompute Risk Model"**.

---

## 🛠️ Tech Stack

- **Frontend**: React 18 (Vite), Tailwind CSS, Lucide React, Recharts, jsPDF, Canvas Confetti
- **Backend**: Node.js, Express.js (REST API, Multipart Uploads via Multer, PapaParse, SheetJS)
- **Database**: SQLite (via `sql.js` WebAssembly engine with file persistence in `server/data/sentinel.db`)
- **Authentication**: JWT Mock Auth with Role-based Access Control (Admin / Mentor)

---

## 🚀 How to Run Locally

```bash
# 1. Install all dependencies
npm run install:all

# 2. Build the client
npm run build

# 3. Start the unified production server
npm start
```

The dashboard will be live at **http://localhost:5000**.
