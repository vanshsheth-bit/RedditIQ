"use client";

import Link from "next/link";
import Code from "@/components/ui/Code";
import { API_BASE_URL } from "@/lib/api";

export default function DevelopersPage() {
  const curl = `curl -X POST ${API_BASE_URL}/api/v1/dev/search/ \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query":"best budget phone 2025"}'`;

  const node = `import fetch from 'node-fetch';

const res = await fetch('${API_BASE_URL}/api/v1/dev/search/', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ query: 'best budget phone 2025' })
});
const data = await res.json();
console.log(data);`;

  const py = `import requests

r = requests.post(
  '${API_BASE_URL}/api/v1/dev/search/',
  headers={'Authorization': 'Bearer YOUR_API_KEY'},
  json={'query': 'best budget phone 2025'}
)
print(r.json())`;

  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold text-black">Developers</h1>
          <p className="text-black">Plug-and-play Community Intelligence API. Summaries, pros/cons, sentiment, mentions, and sources—grounded in Reddit discussions.</p>
        </header>

        <div className="flex gap-3">
          <Link className="px-4 py-2 rounded-md bg-indigo-600 text-white" href="/dashboard/dev-api">Go to Dev Dashboard</Link>
          <a className="px-4 py-2 rounded-md bg-slate-900 text-white" href={`${API_BASE_URL}/api/docs/`} target="_blank">Swagger Docs</a>
          <a className="px-4 py-2 rounded-md bg-slate-200 text-slate-900" href={`${API_BASE_URL}/api/redoc/`} target="_blank">Redoc</a>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-black">Quickstart</h2>
          <p className="text-black">Use your API key from the Dev Dashboard. Send it in the Authorization header.</p>
          <div className="space-y-3">
            <h3 className="font-semibold text-black">curl</h3>
            <Code lang="bash">{curl}</Code>
          </div>
          <div className="space-y-3">
            <h3 className="font-semibold text-black">Node/TS (fetch)</h3>
            <Code lang="ts">{node}</Code>
          </div>
          <div className="space-y-3">
            <h3 className="font-semibold text-black">Python (requests)</h3>
            <Code lang="python">{py}</Code>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-black">Pricing</h2>
          <p className="text-black">Free, Hobby, Pro, and Enterprise plans are available. Upgrade anytime from the Dev Dashboard.</p>
        </section>
      </div>
    </div>
  );
}
