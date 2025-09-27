"use client";

import Link from "next/link";

const PLANS = [
  { id: "free", name: "Free", price: "$0/mo", features: ["1k requests/month", "2 rps burst 5"], cta: "Select Free" },
  { id: "hobby", name: "Hobby", price: "$29/mo", features: ["10k requests/month", "5 rps burst 10"], cta: "Select Hobby" },
  { id: "pro", name: "Pro", price: "$99/mo", features: ["100k requests/month", "10 rps burst 20"], cta: "Select Pro" },
  { id: "enterprise", name: "Enterprise", price: "Contact", features: ["1M+ requests/month", "Custom limits, SLAs"], cta: "Contact Sales" },
];

export default function DevApiPricingPage() {
  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-10 text-black">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Developer API Plans</h1>
          <div className="flex gap-2">
            <a className="px-3 py-1.5 rounded-md bg-slate-900 text-white" href="http://localhost:8000/api/docs/" target="_blank">Swagger</a>
            <a className="px-3 py-1.5 rounded-md bg-slate-200 text-slate-900" href="http://localhost:8000/api/redoc/" target="_blank">Redoc</a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLANS.map((p) => (
            <div key={p.id} className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col">
              <div className="text-sm uppercase tracking-wide text-black mb-1">{p.name}</div>
              <div className="text-2xl font-bold mb-4">{p.price}</div>
              <ul className="space-y-2 mb-6 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2"><span className="mt-1">✓</span><span>{f}</span></li>
                ))}
              </ul>
              <Link
                href={`/dashboard/dev-api/plan/${p.id}`}
                className="mt-auto inline-block text-center px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-500"
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
