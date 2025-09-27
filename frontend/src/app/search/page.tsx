"use client";

import { useState } from "react";
import SearchBar from "@/components/search/SearchBar";
import AISummaryCard from "@/components/search/AISummaryCard";
import ProsConsCard from "@/components/search/ProsConsCard";
import SentimentPie from "@/components/search/SentimentPie";
import MentionsBar from "@/components/search/MentionsBar";
import SourcesList from "@/components/search/SourcesList";
import type { SearchResult } from "@/types/search";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);

  async function onSearch(q: string) {
    setQuery(q);
    setError(null);
    setLoading(true);
    try {
      // TODO: Replace with real API call: await apiPost<SearchResult>("/api/search", { q })
      await new Promise((r) => setTimeout(r, 800));
      const mock: SearchResult = {
        query: q,
        summary: {
          headline: "AI Summary",
          text:
            "People on Reddit generally view this positively for affordability and community support. However, concerns around build quality and after-sales service are recurring themes. Overall sentiment leans positive with caveats for long-term reliability.",
        },
        pros: [
          "Great value for money",
          "Active and helpful community",
          "Wide availability of parts",
        ],
        cons: [
          "Mixed reports on durability",
          "Customer support can be slow",
          "Occasional software issues after updates",
        ],
        sentiment: { positive: 62, neutral: 24, negative: 14 },
        mentions: [
          { name: "r/technology", count: 42 },
          { name: "r/gadgets", count: 31 },
          { name: "r/buyitforlife", count: 18 },
          { name: "r/AskReddit", count: 12 },
        ],
        sources: [
          { title: "Great overview thread", url: "https://reddit.com/r/technology/comments/abc123" },
          { title: "User review round-up", url: "https://reddit.com/r/gadgets/comments/def456" },
          { title: "Long-term reliability discussion", url: "https://reddit.com/r/buyitforlife/comments/ghi789" },
        ],
      };
      setResult(mock);
    } catch (e: any) {
      setError(e?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <SearchBar onSubmit={onSearch} loading={loading} initialQuery={query} />
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 mb-6">
            {error}
          </div>
        )}

        {!result && !loading && (
          <div className="text-slate-600 text-center mt-16">Try a question like: "Is the Pixel 9 worth it now?"</div>
        )}

        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <AISummaryCard headline={result.summary.headline} text={result.summary.text} />
              <ProsConsCard pros={result.pros} cons={result.cons} />
              <SourcesList sources={result.sources} />
            </div>
            <div className="space-y-6">
              <SentimentPie {...result.sentiment} />
              <MentionsBar items={result.mentions} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
