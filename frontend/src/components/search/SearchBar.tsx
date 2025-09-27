"use client";

import { useState } from "react";

interface Props {
  initialQuery?: string;
  onSubmit: (query: string) => void;
  loading?: boolean;
}

export default function SearchBar({ initialQuery = "", onSubmit, loading }: Props) {
  const [q, setQ] = useState(initialQuery);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    onSubmit(q.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto flex items-center gap-2">
      <input
        className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500"
        placeholder="Ask anything about Reddit..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Search query"
      />
      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-emerald-600 px-5 py-3 text-white font-medium shadow-md hover:bg-emerald-500 disabled:opacity-60"
        aria-label="Run search"
      >
        {loading ? "Searching..." : "Search"}
      </button>
    </form>
  );
}
