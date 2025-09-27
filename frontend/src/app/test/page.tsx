"use client";

import { useEffect, useState } from "react";

export default function TestPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/health/")
      .then((res) => res.json())
      .then((json) => setData(json));
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white">
      <h1 className="text-2xl font-bold">API Test</h1>
      <pre className="mt-4 p-4 bg-gray-100 rounded">
        {JSON.stringify(data, null, 2)}
      </pre>
    </main>
  );
}
