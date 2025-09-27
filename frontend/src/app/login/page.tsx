"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/AuthCard";
import { apiPost } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErr, setFieldErr] = useState<{ username?: boolean; password?: boolean; attempts_left?: number }>({});

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErr({});
    try {
      await apiPost<{ detail: string }>("/api/auth/login/", { username, password });
      // notify app that auth state changed so NavBar refetches
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("riq-auth-changed"));
      }
      router.push("/");
    } catch (err: any) {
      let msg = err?.message || "Login failed";
      try {
        const parsed = JSON.parse(msg);
        if (parsed?.error) {
          msg = parsed.error;
        }
        if (parsed?.fields || parsed?.attempts_left !== undefined) {
          setFieldErr({
            username: parsed?.fields?.username,
            password: parsed?.fields?.password,
            attempts_left: parsed?.attempts_left,
          });
        }
      } catch {}
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Sign In" variant="light">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-slate-700 mb-1">Username</label>
          <input
            className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="yourusername"
            required
          />
          {fieldErr.username && (
            <p className="mt-1 text-xs text-red-600">No account found with that username.</p>
          )}
        </div>
        <div>
          <label className="block text-sm text-slate-700 mb-1">Password</label>
          <div className="relative">
            <input
              type={showPwd ? "text" : "password"}
              className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 pr-10 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
              aria-label="Toggle password visibility"
            >
              {showPwd ? "🙈" : "👁️"}
            </button>
          </div>
          {fieldErr.password && (
            <p className="mt-1 text-xs text-red-600">Incorrect password.</p>
          )}
        </div>
        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">{error}{fieldErr.attempts_left !== undefined ? ` (Attempts left: ${fieldErr.attempts_left})` : ""}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-4 py-2 font-medium text-white transition"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
        <p className="text-sm text-slate-500 text-center">
          No account? <a href="/signup" className="text-indigo-600 hover:underline">Create account</a>
        </p>
      </form>
    </AuthCard>
  );
}
