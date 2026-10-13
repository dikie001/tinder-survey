"use client";

import { useState } from "react";

export default function TestTinderEndpoint() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const testTinderAPI = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/tinder/real/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setResult({
        error: (err as Error).message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Tinder API Test</h1>

        <div className="mb-6">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@example.com"
            className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded"
          />
        </div>

        <button
          onClick={testTinderAPI}
          disabled={loading || !email}
          className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded font-bold"
        >
          {loading ? "Loading..." : "Test API"}
        </button>

        {result && (
          <div className="mt-8">
            <pre className="bg-gray-900 p-4 rounded overflow-auto text-xs">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
