export interface SearchResult {
  query: string;
  summary: { headline: string; text: string };
  pros: string[];
  cons: string[];
  sentiment: { positive: number; neutral: number; negative: number };
  mentions: { name: string; count: number }[];
  sources: { title: string; url: string }[];
  stale?: boolean;
  last_refreshed?: string | null;
}
