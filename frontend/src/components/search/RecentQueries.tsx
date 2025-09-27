"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";

interface Item {
  id: number;
  text: string;
  created_at: string;
  ai_summary?: string | null;
  ai_sentiment?: { positive: number; neutral: number; negative: number } | null;
}

export default function RecentQueries({ onSelect }: { onSelect: (q: string) => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0); // 0-based page index
  const pageSize = 5;

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const data = await apiGet<Item[]>("/api/queries/");
        if (mounted) setItems(data);
      } catch {
        // silently ignore
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading && items.length === 0) {
    return (
      <div className="rounded-2xl bg-slate-800 text-slate-300 ring-1 ring-slate-700/40 p-4 text-sm">Loading recent queries…</div>
    );
  }

  if (items.length === 0) return null;

  return (
    <div className="rounded-2xl bg-slate-800 text-slate-100 ring-1 ring-slate-700/40 p-5">
      <div className="flex items-center justify-between mb-3">
        <button
          aria-label="Previous"
          className="px-2 py-1 rounded-md bg-slate-700 text-slate-100 disabled:opacity-40"
          disabled={page === 0}
          onClick={() => setPage((p) => Math.max(0, p - 1))}
        >
          ◀
        </button>
        <div className="text-xs text-slate-300">Page {page + 1} / {Math.max(1, Math.ceil(items.length / pageSize))}</div>
        <button
          aria-label="Next"
          className="px-2 py-1 rounded-md bg-slate-700 text-slate-100 disabled:opacity-40"
          disabled={(page + 1) * pageSize >= items.length}
          onClick={() => setPage((p) => (p + 1) * pageSize < items.length ? p + 1 : p)}
        >
          ▶
        </button>
      </div>

      <ul className="space-y-3">
        {items.slice(page * pageSize, page * pageSize + pageSize).map((it) => (
          <li key={it.id}>
            <button
              className="text-left w-full text-emerald-300 hover:text-emerald-200 hover:underline"
              onClick={() => onSelect(it.text)}
            >
              {it.text}
            </button>
            {it.ai_summary ? (
              <div className="text-xs text-slate-300 mt-1 line-clamp-2">{it.ai_summary}</div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
