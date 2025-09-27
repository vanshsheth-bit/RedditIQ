"use client";

interface Props {
  pros: string[];
  cons: string[];
}

export default function ProsConsCard({ pros, cons }: Props) {
  return (
    <div className="rounded-xl bg-white shadow-md border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <h4 className="font-semibold text-slate-900 mb-2">Pros</h4>
        <ul className="list-disc list-inside space-y-1 text-slate-700">
          {pros.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="font-semibold text-slate-900 mb-2">Cons</h4>
        <ul className="list-disc list-inside space-y-1 text-slate-700">
          {cons.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
