export default function HomePage() {
  return (
    <div className="card">
      <h1>Prowider Mini Lead Distribution System</h1>
      <p>
        This implementation focuses on correct provider allocation, database persistence,
        concurrency-safe quota updates, webhook idempotency, and dashboard updates.
      </p>
      <ul>
        <li>Use /request-service to create leads.</li>
        <li>Use /dashboard to view provider quotas and assigned leads.</li>
        <li>Use /test-tools to reset quotas and generate concurrent test leads.</li>
      </ul>
    </div>
  );
}
