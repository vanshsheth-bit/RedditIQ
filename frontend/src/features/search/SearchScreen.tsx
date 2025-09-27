"use client";

import { useState } from "react";
import Image from "next/image";
import SearchBar from "@/components/search/SearchBar";
import AISummaryCard from "@/components/search/AISummaryCard";
import ProsConsCard from "@/components/search/ProsConsCard";
import SentimentPie from "@/components/search/SentimentPie";
// import MentionsBar from "@/components/search/MentionsBar"; // hidden per request
import SourcesList from "@/components/search/SourcesList";
import type { SearchResult } from "@/types/search";
import { apiPost } from "@/lib/api";
import Spinner from "@/components/ui/Spinner";
import Toast from "@/components/ui/Toast";
import RecentQueries from "@/components/search/RecentQueries";

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);

  async function onSearch(q: string) {
    setQuery(q);
    setError(null);
    setLoading(true);
    try {
      const data = await apiPost<any>("/api/search/", { query: q });
      const mapped: SearchResult = {
        query: q,
        summary: { headline: "AI Summary", text: data.summary },
        pros: data.pros ?? [],
        cons: data.cons ?? [],
        sentiment: {
          positive: data.sentiment?.positive ?? 0,
          neutral: data.sentiment?.neutral ?? 0,
          negative: data.sentiment?.negative ?? 0,
        },
        mentions: (data.mentions ?? []).map((m: any) => ({ name: m.term, count: m.count })),
        sources: data.sources ?? [],
      };
      setResult(mapped);
    } catch (e: any) {
      const msg = e?.message || "Search failed";
      setError(msg);
      setToast(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-50">
      {/* Hero */}
      <section className="bg-gradient-to-b from-slate-900 to-slate-800 text-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl shadow-2xl ring-1 ring-slate-700/40">
            <Image
              src="/hero-abstract.svg"
              alt="Community insights visual"
              width={1600}
              height={500}
              className="w-full h-[220px] md:h-[320px] object-cover"
              priority
            />
          </div>
          <h1 className="mt-10 text-center text-4xl md:text-6xl font-extrabold tracking-tight">RedditiQ</h1>
          <p className="mt-4 text-center text-slate-300 text-lg md:text-xl max-w-3xl mx-auto">
            Ask anything about Reddit. Get a clear, trustworthy answer backed by real community discussion.
          </p>
          <div className="mt-6 relative max-w-3xl mx-auto">
            <SearchBar onSubmit={onSearch} loading={loading} initialQuery={query} />
            {loading ? (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <Spinner size={20} />
              </div>
            ) : null}
          </div>
          <div className="mt-3 text-center">
            <button
              onClick={() => onSearch("Is the Pixel 9 worth it now?")}
              className="text-emerald-300 hover:text-emerald-200 text-sm underline-offset-2 hover:underline"
            >
              Try: "Is the Pixel 9 worth it now?"
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 mb-6">
            {error}
          </div>
        )}

        {!result && !loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2">
              <div className="rounded-2xl bg-slate-800 text-slate-100 p-6 ring-1 ring-slate-700/40 shadow-xl">
                <h3 className="text-xl md:text-2xl font-semibold">How RedditIQ Works</h3>
                <p className="mt-2 text-slate-300">
                  RedditIQ analyzes thousands of Reddit discussions to provide comprehensive, data-driven answers to your questions.
                  Our AI summarizes community insights and sentiment to deliver trustworthy information.
                </p>
                <div className="mt-6 grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-emerald-400 text-2xl md:text-3xl font-bold">1M+</div>
                    <div className="text-slate-400 text-xs">Posts Analyzed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-emerald-400 text-2xl md:text-3xl font-bold">500K+</div>
                    <div className="text-slate-400 text-xs">Communities</div>
                  </div>
                  <div className="text-center">
                    <div className="text-emerald-400 text-2xl md:text-3xl font-bold">95%</div>
                    <div className="text-slate-400 text-xs">Accuracy Rate</div>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <div className="rounded-2xl bg-slate-800 text-slate-100 p-4 ring-1 ring-slate-700/40 shadow-xl">
                <div className="flex items-center gap-2 text-slate-200 font-semibold mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 22a9.99 9.99 0 0 1-7.07-2.93A9.99 9.99 0 0 1 2 12C2 6.48 6.48 2 12 2s10 4.48 10 10-4.48 10-10 10Zm1-10V7h-2v7h6v-2h-4Z"/></svg>
                  Recent
                </div>
                <RecentQueries onSelect={(q) => onSearch(q)} />
              </div>
            </div>
          </div>
        ) : null}

        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <AISummaryCard headline={result.summary.headline} text={result.summary.text} />
              <ProsConsCard pros={result.pros} cons={result.cons} />
              <SourcesList sources={result.sources} />
            </div>
            <div className="space-y-6">
              <SentimentPie {...result.sentiment} />
              {/* <MentionsBar items={result.mentions} /> */}
              <RecentQueries onSelect={(q) => onSearch(q)} />
            </div>
          </div>
        )}
      </div>
      {toast ? <Toast message={toast} onClose={() => setToast(null)} /> : null}
    </div>
  );
}
