import React, { useState } from 'react';
import { Sliders, RefreshCw, Sparkles, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { RiskBadge } from '../common/RiskBadge';

export function WhatIfSimulator({ student, initialData }) {
  const [attendance, setAttendance] = useState(
    initialData.attendanceRecords?.length > 0
      ? Math.round(initialData.attendanceRecords.reduce((a, b) => a + Number(b.attendance_percent), 0) / initialData.attendanceRecords.length)
      : 75
  );

  const [backlogs, setBacklogs] = useState(
    initialData.attemptHistory?.filter(a => a.status === 'Fail' || a.status === 'Pending').length || 0
  );

  const [feeDaysOverdue, setFeeDaysOverdue] = useState(
    initialData.feeRecords?.length > 0 && !initialData.feeRecords[0].paid_date
      ? initialData.feeRecords[0].days_overdue
      : 0
  );

  const [marksAverage, setMarksAverage] = useState(
    initialData.marksRecords?.length > 0
      ? Math.round(initialData.marksRecords.reduce((a, b) => a + Number(b.marks_obtained), 0) / initialData.marksRecords.length)
      : 65
  );

  const [simulationResult, setSimulationResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async (customAtt = attendance, customBack = backlogs, customFee = feeDaysOverdue, customMarks = marksAverage) => {
    setLoading(true);
    try {
      const res = await api.simulateWhatIf({
        studentId: student.student_id,
        attendancePercent: customAtt,
        backlogsCount: customBack,
        feeDaysOverdue: customFee,
        marksAverage: customMarks
      });
      setSimulationResult(res);
    } catch (err) {
      console.error('Simulation failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    const origAtt = initialData.attendanceRecords?.length > 0
      ? Math.round(initialData.attendanceRecords.reduce((a, b) => a + Number(b.attendance_percent), 0) / initialData.attendanceRecords.length)
      : 75;
    const origBack = initialData.attemptHistory?.filter(a => a.status === 'Fail' || a.status === 'Pending').length || 0;
    const origFee = initialData.feeRecords?.length > 0 && !initialData.feeRecords[0].paid_date
      ? initialData.feeRecords[0].days_overdue
      : 0;
    const origMarks = initialData.marksRecords?.length > 0
      ? Math.round(initialData.marksRecords.reduce((a, b) => a + Number(b.marks_obtained), 0) / initialData.marksRecords.length)
      : 65;

    setAttendance(origAtt);
    setBacklogs(origBack);
    setFeeDaysOverdue(origFee);
    setMarksAverage(origMarks);
    handleSimulate(origAtt, origBack, origFee, origMarks);
  };

  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-white to-teal-50/40 dark:from-slate-900 dark:to-slate-800/60 border border-teal-200/80 dark:border-teal-900/40 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-tsec-teal flex items-center justify-center text-white shadow-sm">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              What-If Intervention Simulator
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Simulate hypothetical counselling interventions to forecast risk mitigation in real-time
            </p>
          </div>
        </div>

        <button
          onClick={handleReset}
          className="self-start sm:self-auto flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1" /> Reset to Actual
        </button>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Attendance Slider */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Hypothetical Attendance Target
            </label>
            <span className="text-sm font-extrabold text-teal-600 dark:text-teal-400">
              {attendance}%
            </span>
          </div>
          <input
            type="range"
            min="30"
            max="100"
            value={attendance}
            onChange={(e) => {
              const val = Number(e.target.value);
              setAttendance(val);
              handleSimulate(val, backlogs, feeDaysOverdue, marksAverage);
            }}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-500"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-1">
            <span>30% (Critical)</span>
            <span className="text-amber-500 font-medium">65% (Cutoff)</span>
            <span>100% (Perfect)</span>
          </div>
        </div>

        {/* Backlogs Slider */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Remedial Backlogs Cleared
            </label>
            <span className="text-sm font-extrabold text-orange-600 dark:text-orange-400">
              {backlogs} pending
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="5"
            value={backlogs}
            onChange={(e) => {
              const val = Number(e.target.value);
              setBacklogs(val);
              handleSimulate(attendance, val, feeDaysOverdue, marksAverage);
            }}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-1">
            <span>0 (All Cleared)</span>
            <span>2 (Warning)</span>
            <span>5 (Critical)</span>
          </div>
        </div>

        {/* Fee Overdue Days Slider */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Fee Clearance & Extension
            </label>
            <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400">
              {feeDaysOverdue === 0 ? 'Fully Paid' : `${feeDaysOverdue} days overdue`}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="90"
            step="5"
            value={feeDaysOverdue}
            onChange={(e) => {
              const val = Number(e.target.value);
              setFeeDaysOverdue(val);
              handleSimulate(attendance, backlogs, val, marksAverage);
            }}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-1">
            <span>0 (Cleared)</span>
            <span>30 days</span>
            <span>90 days overdue</span>
          </div>
        </div>

        {/* Test Marks Average */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Projected Test Marks Average
            </label>
            <span className="text-sm font-extrabold text-teal-600 dark:text-teal-400">
              {marksAverage}%
            </span>
          </div>
          <input
            type="range"
            min="20"
            max="100"
            value={marksAverage}
            onChange={(e) => {
              const val = Number(e.target.value);
              setMarksAverage(val);
              handleSimulate(attendance, backlogs, feeDaysOverdue, val);
            }}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-500"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-1">
            <span>20% (Failing)</span>
            <span>50% (Passing)</span>
            <span>100% (Distinction)</span>
          </div>
        </div>
      </div>

      {/* Real-time Result Comparison Card */}
      {simulationResult && (
        <div className="mt-6 p-4 rounded-xl bg-slate-900 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Intervention Outcome Forecast</p>
              <h4 className="font-bold text-sm text-white">
                If student achieves these targets:
              </h4>
            </div>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-6">
            <div className="text-center">
              <p className="text-[10px] text-slate-400 uppercase tracking-wider">Original</p>
              <div className="mt-1">
                <RiskBadge tier={simulationResult.original?.finalTier || 'Low'} score={simulationResult.original?.finalScore} />
              </div>
            </div>

            <ArrowRight className="w-5 h-5 text-teal-400" />

            <div className="text-center">
              <p className="text-[10px] text-teal-300 font-semibold uppercase tracking-wider">Simulated</p>
              <div className="mt-1">
                <RiskBadge tier={simulationResult.simulated.finalTier} score={simulationResult.simulated.finalScore} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
