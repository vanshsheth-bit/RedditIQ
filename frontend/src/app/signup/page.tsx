"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/AuthCard";
import { apiPost } from "@/lib/api";

export default function SignupPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showPwd2, setShowPwd2] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (password !== confirmPassword) {
        setError("Passwords do not match");
        setLoading(false);
        return;
      }
      // Basic email pattern check
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("Please enter a valid email address");
        setLoading(false);
        return;
      }
      await apiPost<{ id: number; username: string }>("/api/auth/register/", {
        first_name: firstName,
        last_name: lastName,
        email,
        username,
        password,
        confirm_password: confirmPassword,
        date_of_birth: dateOfBirth,
      });
      router.push("/login");
    } catch (err: any) {
      setError(err?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Register" variant="light">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-700 mb-1">First Name</label>
            <input
              className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="John"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">Last Name</label>
            <input
              className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Doe"
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-sm text-slate-700 mb-1">E‑mail</label>
          <input
            type="email"
            className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>
        <div>
          <label className="block text-sm text-slate-700 mb-1">Username</label>
          <input
            className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="yourusername"
            required
          />
        </div>
        <div>
          <label className="block text-sm text-slate-700 mb-1">Password</label>
          <div className="relative">
            <input
              type={showPwd ? "text" : "password"}
              className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 pr-10 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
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
          <p className="mt-1 text-xs text-slate-500">must contain 8 char.</p>
        </div>
        <div>
          <label className="block text-sm text-slate-700 mb-1">Confirm Password</label>
          <div className="relative">
            <input
              type={showPwd2 ? "text" : "password"}
              className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 pr-10 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPwd2((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
              aria-label="Toggle confirm password visibility"
            >
              {showPwd2 ? "🙈" : "👁️"}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-sm text-slate-700 mb-1">Date of birth</label>
          <input
            type="date"
            className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            required
          />
        </div>
        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">{error}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-4 py-2 font-medium text-white transition"
        >
          {loading ? "Creating..." : "Create Account"}
        </button>
        <p className="text-xs text-slate-500 text-center">
          By continuing, you agree to our
          {" "}
          <a href="/terms" className="text-indigo-600 hover:underline">Terms of Service</a>
          {" "}and{ " "}
          <a href="/privacy" className="text-indigo-600 hover:underline">Privacy Policy</a>.
        </p>
      </form>
    </AuthCard>
  );
}
