"use client";

export default function SourcesList({ sources }: { sources: { title: string; url: string }[] }) {
  return (
    <div className="rounded-xl bg-white shadow-md border border-slate-200 p-5">
      <h4 className="font-semibold text-slate-900 mb-3">Top Reddit Sources</h4>
      <ul className="space-y-2">
        {sources.map((s, i) => (
          <li key={i}>
            <a className="text-indigo-600 hover:underline" href={s.url} target="_blank" rel="noreferrer">
              {s.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
