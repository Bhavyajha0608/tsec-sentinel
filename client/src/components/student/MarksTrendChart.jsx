import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend 
} from 'recharts';

export function MarksTrendChart({ records = [] }) {
  // Group by test name and map subjects
  const testNames = ['Unit Test 1', 'Unit Test 2', 'Semester Prelim'];
  const subjects = Array.from(new Set(records.map(r => r.subject)));

  const chartData = testNames.map(testName => {
    const row = { testName };
    subjects.forEach(subj => {
      const match = records.find(r => r.test_name === testName && r.subject === subj);
      if (match) {
        row[subj] = Number(match.marks_obtained);
      }
    });
    return row;
  });

  const colors = ['#0FA3A3', '#3B82F6', '#8B5CF6', '#EC4899'];

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-base text-slate-800 dark:text-white">
            Subject Marks & Academic Slope
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tracking consecutive score progression across internal assessments
          </p>
        </div>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
            <XAxis dataKey="testName" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0F172A',
                border: 'none',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '12px'
              }}
            />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
            {subjects.map((subj, idx) => (
              <Line
                key={subj}
                type="monotone"
                dataKey={subj}
                stroke={colors[idx % colors.length]}
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
