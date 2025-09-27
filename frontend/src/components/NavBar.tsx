"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { apiGet } from "@/lib/api";
import { usePathname } from "next/navigation";

interface Me { id: number; username: string; first_name?: string; last_name?: string }

export default function NavBar() {
  const [me, setMe] = useState<Me | null>(null);
  const pathname = usePathname();

  const fetchMe = useCallback(async () => {
    try {
      const data = await apiGet<Me>("/api/auth/me/");
      setMe(data);
    } catch {
      setMe(null);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  // Refetch on route changes
  useEffect(() => {
    fetchMe();
  }, [pathname, fetchMe]);

  // Refetch on focus/visibility and custom auth events
  useEffect(() => {
    const onFocus = () => fetchMe();
    const onVisibility = () => {
      if (document.visibilityState === "visible") fetchMe();
    };
    const onAuthChanged = () => fetchMe();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("riq-auth-changed", onAuthChanged as EventListener);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("riq-auth-changed", onAuthChanged as EventListener);
    };
  }, [fetchMe]);

  return (
    <div className="w-full border-b border-slate-800/80 bg-slate-900/70 backdrop-blur">
      <div className="mx-auto max-w-6xl flex items-center justify-between p-3">
        <Link href="/" className="text-white font-semibold">RedditIQ</Link>
        <div className="flex items-center gap-3 text-sm">
          {me ? (
            <>
              <span className="text-slate-300">Hi, {(me.first_name || me.last_name) ? `${me.first_name ?? ""} ${me.last_name ?? ""}`.trim() : me.username}</span>
              <Link href="/developers" className="text-slate-300 hover:text-white">Developers</Link>
              <Link href="/search" className="text-slate-300 hover:text-white">Search</Link>
              <Link href="/profile" className="text-indigo-400 hover:text-indigo-300">Profile</Link>
            </>
          ) : (
            <>
              <Link href="/login" className="text-slate-300 hover:text-white">Sign in</Link>
              <Link href="/signup" className="text-indigo-400 hover:text-indigo-300">Create account</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
