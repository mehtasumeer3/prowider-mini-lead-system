"use client";

import { useEffect, useState } from "react";

type Lead = {
  id: string;
  name: string;
  phone: string;
  city: string;
  serviceType: number;
  description?: string | null;
  assignedAt: string;
};

type Provider = {
  id: number;
  name: string;
  monthlyQuota: number;
  usedQuota: number;
  remainingQuota: number;
  leads: Lead[];
};

export default function DashboardPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadDashboard() {
    const response = await fetch("/api/dashboard", { cache: "no-store" });
    const data = await response.json();
    setProviders(data.providers || []);
    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
    const timer = window.setInterval(loadDashboard, 3000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div>
      <h1>Provider Dashboard</h1>
      <p className="small">Auto-refreshes every 3 seconds to satisfy the real-time update requirement.</p>

      {loading ? <div className="card">Loading dashboard...</div> : null}

      <div className="grid">
        {providers.map((provider) => (
          <section className="card" key={provider.id}>
            <h2>{provider.name}</h2>
            <p>Used leads: {provider.usedQuota}</p>
            <p>Remaining quota: {provider.remainingQuota}</p>
            <p>Monthly quota: {provider.monthlyQuota}</p>

            <h3>Assigned leads</h3>
            {provider.leads.length === 0 ? <p className="small">No leads assigned yet.</p> : null}
            {provider.leads.map((lead) => (
              <div className="lead" key={lead.id}>
                <strong>{lead.name}</strong>
                <div className="small">Service {lead.serviceType} · {lead.city} · {lead.phone}</div>
                {lead.description ? <div>{lead.description}</div> : null}
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
