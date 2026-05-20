"use client";

import { useState } from "react";

export default function TestToolsPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function post(url: string, body?: unknown) {
    setLoading(true);
    setMessage(null);

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();
    setLoading(false);
    setMessage(JSON.stringify(data, null, 2));
  }

  return (
    <div className="card">
      <h1>Test Tools</h1>
      <p className="small">These actions simulate webhook and concurrency test cases.</p>

      <div className="form">
        <button disabled={loading} onClick={() => post("/api/webhook/reset-quota", { eventId: `quota-reset-${Date.now()}` })}>
          Reset provider quota to 10
        </button>

        <button disabled={loading} onClick={() => post("/api/webhook/reset-quota", { eventId: "same-webhook-event" })}>
          Call same webhook event repeatedly
        </button>

        <button disabled={loading} onClick={() => post("/api/test-tools/generate-leads")}>
          Generate 10 leads instantly
        </button>
      </div>

      {message && (
        <pre className="status" style={{ whiteSpace: "pre-wrap", overflow: "auto" }}>
          {message}
        </pre>
      )}
    </div>
  );
}
