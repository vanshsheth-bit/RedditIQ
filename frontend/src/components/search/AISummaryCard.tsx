"use client";

interface Props {
  headline: string;
  text: string;
}

export default function AISummaryCard({ headline, text }: Props) {
  return (
    <div className="rounded-xl bg-white shadow-md border border-slate-200 p-5">
      <h3 className="text-lg font-semibold text-slate-900 mb-2">{headline}</h3>
      <p className="text-slate-700 leading-relaxed whitespace-pre-line">{text}</p>
    </div>
  );
}
