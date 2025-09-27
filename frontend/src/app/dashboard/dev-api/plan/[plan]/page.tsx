"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiPost } from "@/lib/api";

const PLAN_DETAILS: Record<string, { name: string; price: string; features: string[] }> = {
  free: {
    name: "Free",
    price: "$0/mo",
    features: ["1k requests/month", "2 rps burst 5", "Email support"],
  },
  hobby: {
    name: "Hobby",
    price: "$29/mo",
    features: ["10k requests/month", "5 rps burst 10", "Email support"],
  },
  pro: {
    name: "Pro",
    price: "$99/mo",
    features: ["100k requests/month", "10 rps burst 20", "Priority support"],
  },
  enterprise: {
    name: "Enterprise",
    price: "Contact",
    features: ["1M+ requests/month", "Custom rps/burst", "SLA & support"],
  },
};

export default function PlanPage() {
  const params = useParams<{ plan: string }>();
  const router = useRouter();
  const plan = String(params.plan || "free");
  const meta = PLAN_DETAILS[plan] || PLAN_DETAILS.free;

  function goCheckout() {
    router.push(`/dashboard/dev-api/checkout?plan=${plan}`);
  }

  async function onGenerate() {
    if (plan === "free") {
      try {
        const data = await apiPost<{ api_key: string; plan: string }>("/api/dev/keys/rotate");
        const key = encodeURIComponent(data.api_key);
        router.push(`/dashboard/dev-api/overview?newKey=${key}`);
      } catch (e) {
        // fallback to overview
        router.push(`/dashboard/dev-api/overview`);
      }
      return;
    }
    goCheckout();
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 py-10 text-black">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">{meta.name} plan</h1>
          <Link href="/dashboard/dev-api" className="text-indigo-600 hover:underline">All plans</Link>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-6">
          <div className="text-2xl font-bold mb-4">{meta.price}</div>
          <ul className="space-y-2 mb-6 text-sm">
            {meta.features.map((f) => (
              <li key={f} className="flex items-start gap-2"><span className="mt-1">✓</span><span>{f}</span></li>
            ))}
          </ul>
          <button
            onClick={onGenerate}
            className="inline-flex items-center px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-500"
          >
            Generate Key
          </button>
          <p className="text-sm mt-3">You will be redirected to payment first (coming soon).</p>
        </div>
      </div>
    </div>
  );
}
