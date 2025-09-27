"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-[calc(100vh-56px)] grid place-items-center bg-slate-50">
      <div className="rounded-xl border border-red-200 bg-red-50 shadow-md px-6 py-4 text-red-700 max-w-lg">
        <div className="font-semibold mb-2">Something went wrong</div>
        <div className="text-sm mb-4 whitespace-pre-wrap">{error.message}</div>
        <button
          onClick={reset}
          className="rounded-lg bg-emerald-600 text-white px-4 py-2 hover:bg-emerald-500"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
