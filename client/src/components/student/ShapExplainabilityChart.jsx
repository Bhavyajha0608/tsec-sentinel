import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';

export function ShapExplainabilityChart({ breakdown = {} }) {
  const data = [
    {
      name: 'Attendance Deficit',
      factor: 'Attendance',
      impact: breakdown.attendance?.percentageContribution || 0,
      score: breakdown.attendance?.score || 0,
      value: breakdown.attendance?.currentValue || '-',
      explanation: breakdown.attendance?.explanation || 'Normal',
      color: '#0FA3A3'
    },
    {
      name: 'Active Backlogs',
      factor: 'Backlogs',
      impact: breakdown.backlogs?.percentageContribution || 0,
      score: breakdown.backlogs?.score || 0,
      value: breakdown.backlogs?.currentValue || '0 backlogs',
      explanation: breakdown.backlogs?.explanation || 'No backlogs',
      color: '#F97316'
    },
    {
      name: 'Fee Overdue',
      factor: 'Fees',
      impact: breakdown.fees?.percentageContribution || 0,
      score: breakdown.fees?.score || 0,
      value: breakdown.fees?.currentValue || 'Paid',
      explanation: breakdown.fees?.explanation || 'Fee payments clear',
      color: '#EAB308'
    },
    {
      name: 'Academic Decline',
      factor: 'Marks Trend',
      impact: breakdown.academicTrend?.percentageContribution || 0,
      score: breakdown.academicTrend?.score || 0,
      value: breakdown.academicTrend?.currentValue || 'Passing',
      explanation: breakdown.academicTrend?.explanation || 'Scores steady',
      color: '#EF4444'
    }
  ];

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-base text-slate-800 dark:text-white">
            AI Factor Explainability (SHAP Contribution)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Relative percentage influence of each institutional metric on this student's risk profile
          </p>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 10, right: 30, left: 40, bottom: 5 }}
          >
            <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
            <YAxis dataKey="factor" type="category" tick={{ fontSize: 12, fontWeight: 500 }} />
            <Tooltip
              formatter={(val, name, item) => [
                `${val}% impact (+${item.payload.score} risk points)`,
                'Factor Weight'
              ]}
              labelFormatter={(label) => `Metric: ${label}`}
              contentStyle={{
                backgroundColor: '#0F172A',
                border: 'none',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '12px'
              }}
            />
            <Bar dataKey="impact" radius={[0, 8, 8, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Explanatory Bullet Points */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {data.map((item, idx) => (
          <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 flex items-start space-x-2">
            <span className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: item.color }} />
            <div className="text-xs leading-relaxed">
              <span className="font-semibold text-slate-800 dark:text-slate-200">{item.name}: </span>
              <span className="text-slate-600 dark:text-slate-400">{item.explanation}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
