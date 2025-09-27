"use client";

import { BarChart, Bar, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";

interface Item { name: string; count: number }

export default function MentionsBar({ items }: { items: Item[] }) {
  return (
    <div className="rounded-xl bg-white shadow-md border border-slate-200 p-5">
      <h4 className="font-semibold text-slate-900 mb-2">Mentions</h4>
      <div className="w-full h-64">
        <ResponsiveContainer>
          <BarChart data={items}>
            <CartesianGrid vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="name" tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#6366F1" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
