import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine 
} from 'recharts';

export function AttendanceTrendChart({ records = [] }) {
  const data = records.map(r => ({
    month: r.month,
    attendance: r.attendance_percent
  }));

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-base text-slate-800 dark:text-white">
            6-Month Attendance Trajectory
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monthly recorded attendance with college statutory threshold line (65%)
          </p>
        </div>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(val) => [`${val}%`, 'Attendance']}
              contentStyle={{
                backgroundColor: '#0F172A',
                border: 'none',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '12px'
              }}
            />
            <ReferenceLine y={65} label={{ value: '65% Cutoff', fill: '#EF4444', fontSize: 10 }} stroke="#EF4444" strokeDasharray="4 4" />
            <Line
              type="monotone"
              dataKey="attendance"
              stroke="#0FA3A3"
              strokeWidth={3}
              dot={{ r: 4, fill: '#0FA3A3', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
