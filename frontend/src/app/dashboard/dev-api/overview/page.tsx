"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiGet, apiPost, API_BASE_URL } from "@/lib/api";
import Code from "@/components/ui/Code";

interface UsageResp {
  has_key: boolean;
  plan: string | null;
  active_plan?: string | null;
  subscription_active?: boolean;
  monthly_usage: number;
  monthly_limit: number;
  last_used_at?: string | null;
  created_at?: string | null;
}

export default function DevApiOverviewPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [usage, setUsage] = useState<UsageResp | null>(null);
  const [loading, setLoading] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [testQuery, setTestQuery] = useState<string>("best budget phone 2025");
  const [testKey, setTestKey] = useState<string>("");
  const [testResult, setTestResult] = useState<any | null>(null);
  const [testing, setTesting] = useState(false);

  async function refresh() {
    try {
      setLoading(true);
      const data = await apiGet<UsageResp>("/api/dev/usage");
      setUsage(data);
    } catch (e: any) {
      setError(e?.message || "Failed to load usage");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function runQuickTest() {
    setError(null);
    setTestResult(null);
    try {
      setTesting(true);
      const r = await fetch(`${API_BASE_URL}/api/v1/dev/search/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${testKey.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: testQuery })
      });
      const data = await r.json();
      if (!r.ok) {
        throw new Error(data?.error || r.statusText);
      }
      setTestResult(data);
    } catch (e: any) {
      setError(e?.message || 'Quick test failed');
    } finally {
      setTesting(false);
    }
  }

  function copy(text: string) {
    try {
      navigator.clipboard.writeText(text);
    } catch (e) {
      // noop
    }
  }

  // If redirected from plan page with ?newKey=..., show it once and then clean the URL
  useEffect(() => {
    const nk = params?.get('newKey');
    if (nk) {
      try {
        setNewKey(decodeURIComponent(nk));
        setTestKey(decodeURIComponent(nk));
      } catch {
        setNewKey(nk);
        setTestKey(nk);
      }
      // Replace state to drop the query param without navigation
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('newKey');
        window.history.replaceState({}, '', url.toString());
      }
    }
  }, [params]);

  // Auto-refresh every 10s and on focus/visibility
  useEffect(() => {
    const id = setInterval(() => {
      refresh();
    }, 10000);
    const onFocus = () => refresh();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  async function rotateKey() {
    try {
      setRotating(true);
      setNewKey(null);
      // Gate paid plans without active subscription: navigate to checkout
      if (usage && usage.plan && usage.plan !== 'free' && !usage.subscription_active) {
        router.push(`/dashboard/dev-api/checkout?plan=${usage.plan}`);
        return;
      }
      // Free plan or active subscription: allow key generation
      const data = await apiPost<{ api_key: string; plan: string }>("/api/dev/keys/rotate");
      setNewKey(data.api_key);
      await refresh();
    } catch (e: any) {
      setError(e?.message || "Failed to rotate key");
    } finally {
      setRotating(false);
    }
  }

  const curl = `curl -X POST ${API_BASE_URL}/api/v1/dev/search/ \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query":"best budget phone 2025"}'`;

  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8 text-black">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Developer API — Overview</h1>
          <div className="flex gap-2">
            <Link className="px-3 py-1.5 rounded-md bg-slate-200 text-black" href="/dashboard/dev-api">Plans</Link>
            <a className="px-3 py-1.5 rounded-md bg-slate-900 text-white" href={`${API_BASE_URL}/api/docs/`} target="_blank">Swagger</a>
            <a className="px-3 py-1.5 rounded-md bg-slate-200 text-slate-900" href={`${API_BASE_URL}/api/redoc/`} target="_blank">Redoc</a>
          </div>
        </div>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 text-red-700 p-3">{error}</div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg bg-white border border-slate-200 p-4">
            <div className="text-black text-sm">Plan</div>
            <div className="text-lg font-semibold text-black">{usage?.plan || (loading ? "…" : "None")}</div>
          </div>
          <div className="rounded-lg bg-white border border-slate-200 p-4">
            <div className="text-black text-sm">Usage (month)</div>
            <div className="text-lg font-semibold text-black">{usage ? `${usage.monthly_usage} / ${usage.monthly_limit}` : (loading ? "…" : "0 / 0")}</div>
          </div>
          <div className="rounded-lg bg-white border border-slate-200 p-4">
            <div className="text-black text-sm">Last used</div>
            <div className="text-lg font-semibold text-black">{usage?.last_used_at ? new Date(usage.last_used_at).toLocaleString() : "—"}</div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-black">API Key</h2>
          {!usage?.has_key && (
            <div className="text-black">You have no active key. Generate one below.</div>
          )}
          {newKey && (
            <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-amber-900">
              <div className="font-semibold mb-1">Your new API key (copy and store securely):</div>
              <code className="break-all">{newKey}</code>
            </div>
          )}
          <button
            onClick={rotateKey}
            disabled={rotating}
            className="px-4 py-2 rounded-md bg-indigo-600 text-white disabled:opacity-50"
          >
            {rotating ? "Generating…" : usage?.has_key ? "Rotate Key" : "Generate Key"}
          </button>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-black">Quick Test</h2>
          <p className="text-black">Replace YOUR_API_KEY below with your generated key:</p>
          <Code lang="bash">{curl}</Code>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-black">Quick Test (live)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-sm text-slate-600">API Key</label>
              <input
                value={testKey}
                onChange={(e) => setTestKey(e.target.value)}
                placeholder="Paste your API key here"
                className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-black"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-600">Query</label>
              <input
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-black"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={runQuickTest}
              disabled={testing || !testKey.trim()}
              className="px-4 py-2 rounded-md bg-indigo-600 text-white disabled:opacity-50"
            >
              {testing ? "Running…" : "Run Test"}
            </button>

            <button
              onClick={() => copy(`$headers = @{\n  Authorization = \"Bearer ${testKey.trim()}\"\n  \"Content-Type\" = \"application/json\"\n}\n$body = @{ query = \"${testQuery}\" } | ConvertTo-Json\nInvoke-RestMethod -Uri \"${API_BASE_URL}/api/v1/dev/search/\" -Method Post -Headers $headers -Body $body`)}
              className="px-3 py-2 rounded-md bg-slate-200 text-slate-900"
            >Copy PowerShell</button>

            <button
              onClick={() => copy(`curl.exe -X POST \"${API_BASE_URL}/api/v1/dev/search/\" ^\n  -H \"Authorization: Bearer ${testKey.trim()}\" ^\n  -H \"Content-Type: application/json\" ^\n  -d \"{\\\"query\\\":\\\"${testQuery}\\\"}\"`)}
              className="px-3 py-2 rounded-md bg-slate-200 text-slate-900"
            >Copy curl.exe</button>

            <button
              onClick={() => copy(`curl -X POST ${API_BASE_URL}/api/v1/dev/search/ \\\n  -H \"Authorization: Bearer ${testKey.trim()}\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{"query":"${testQuery}"}'`)}
              className="px-3 py-2 rounded-md bg-slate-200 text-slate-900"
            >Copy curl (macOS/Linux)</button>
          </div>

          {testResult && (
            <div className="rounded-md border border-slate-200 bg-white p-3 text-sm">
              <div className="font-semibold mb-2">Response</div>
              <pre className="overflow-auto text-slate-800"><code>{JSON.stringify(testResult, null, 2)}</code></pre>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
