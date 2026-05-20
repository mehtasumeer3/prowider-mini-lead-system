"use client";

import { FormEvent, useState } from "react";

export default function RequestServicePage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    setIsError(false);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get("name") || ""),
      phone: String(formData.get("phone") || ""),
      city: String(formData.get("city") || ""),
      serviceType: Number(formData.get("serviceType")),
      description: String(formData.get("description") || ""),
    };

    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setIsError(true);
      setMessage(data.message || "Failed to submit lead");
      return;
    }

    form.reset();
    const providerNames = data.lead.assignments.map((x: any) => x.provider.name).join(", ");
    setMessage(`Lead submitted and assigned to: ${providerNames}`);
  }

  return (
    <div className="card">
      <h1>Request Service</h1>
      <p className="small">Same phone number cannot submit the same service twice.</p>

      <form className="form" onSubmit={onSubmit}>
        <label>
          Name
          <input name="name" required />
        </label>

        <label>
          Phone Number
          <input name="phone" required />
        </label>

        <label>
          City
          <input name="city" required />
        </label>

        <label>
          Service Type
          <select name="serviceType" required defaultValue="1">
            <option value="1">Service 1</option>
            <option value="2">Service 2</option>
            <option value="3">Service 3</option>
          </select>
        </label>

        <label>
          Description
          <textarea name="description" rows={4} />
        </label>

        <button disabled={loading}>{loading ? "Submitting..." : "Submit Lead"}</button>
      </form>

      {message && <div className={`status ${isError ? "error" : ""}`}>{message}</div>}
    </div>
  );
}
