"use client";

import { useRouter } from "next/navigation";
import { apiPost } from "@/lib/api";
import { useState } from "react";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onLogout() {
    setLoading(true);
    setError(null);
    try {
      await apiPost<{ detail: string }>("/api/auth/logout/", {});
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("riq-auth-changed"));
      }
      router.push("/login");
    } catch (e: any) {
      setError(e?.message || "Logout failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={onLogout}
        disabled={loading}
        className="rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-60 px-4 py-2 font-medium text-white transition"
      >
        {loading ? "Logging out..." : "Logout"}
      </button>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
