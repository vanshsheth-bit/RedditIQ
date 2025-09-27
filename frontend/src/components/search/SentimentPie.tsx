"use client";

import { Pie, PieChart, Cell, Legend, ResponsiveContainer, Tooltip } from "recharts";

interface SentimentData {
  positive: number;
  neutral: number;
  negative: number;
}

const COLORS = ["#10B981", "#94A3B8", "#EF4444"]; // emerald, slate, red

export default function SentimentPie({ positive, neutral, negative }: SentimentData) {
  const data = [
    { name: "Positive", value: positive },
    { name: "Neutral", value: neutral },
    { name: "Negative", value: negative },
  ];

  return (
    <div className="rounded-xl bg-white shadow-md border border-slate-200 p-5">
      <h4 className="font-semibold text-slate-900 mb-2">Sentiment</h4>
      <div className="w-full h-64">
        <ResponsiveContainer>
          <PieChart>
            <Pie dataKey="value" data={data} cx="50%" cy="50%" outerRadius={80} label>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
