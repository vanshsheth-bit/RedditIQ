"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";
import LogoutButton from "@/components/LogoutButton";

interface MeResponse { id: number; username: string }

export default function ProfilePage() {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await apiGet<MeResponse>("/api/auth/me/");
        if (mounted) setMe(data);
      } catch (e: any) {
        if (mounted) setError("Not logged in");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-800/60 backdrop-blur p-6 shadow-xl text-white">
        <h1 className="text-2xl font-semibold text-center">Profile</h1>
        <div className="mt-6 space-y-3 text-center">
          {me ? (
            <>
              <p className="text-slate-200">Logged in as</p>
              <p className="text-lg font-medium">{me.username}</p>
              <div className="mt-6">
                <LogoutButton />
              </div>
            </>
          ) : (
            <>
              <p className="text-slate-300">{error || "Loading..."}</p>
              <p className="text-sm text-slate-400 mt-2">
                <a href="/login" className="text-indigo-400 hover:text-indigo-300">Go to Login</a>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
