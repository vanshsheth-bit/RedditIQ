"use client";

import React from "react";

type Props = {
  title: string;
  children: React.ReactNode;
  variant?: "dark" | "light";
};

export default function AuthCard({ title, children, variant = "dark" }: Props) {
  const isLight = variant === "light";
  return (
    <div className={
      isLight
        ? "min-h-screen flex items-center justify-center bg-slate-100 p-4"
        : "min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4"
    }>
      <div
        className={
          isLight
            ? "w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-slate-200"
            : "w-full max-w-md rounded-xl border border-slate-700 bg-slate-800/60 backdrop-blur p-6 shadow-xl"
        }
      >
        <h1 className={isLight ? "text-2xl font-semibold text-slate-900 text-center" : "text-2xl font-semibold text-white text-center"}>
          {title}
        </h1>
        <div className="mt-6 space-y-4">{children}</div>
        <p className={isLight ? "mt-6 text-center text-xs text-slate-500" : "mt-6 text-center text-xs text-slate-400"}>RedditIQ</p>
      </div>
    </div>
  );
}
