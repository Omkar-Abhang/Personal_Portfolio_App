import { useEffect, useState } from 'react';
import { getJSON } from './lib/api.js';

// Placeholder until Phase 3 (auth, content CRUD, uploads, inbox, publish/rollback).
export default function App() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    getJSON('/health/ready')
      .then(setHealth)
      .catch((err) => setHealth({ status: 'down', error: err.message }));
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-6">
      <h1 className="text-2xl font-semibold">Control panel</h1>
      <p className="text-muted">Sign-in, content editing and publishing arrive in Phase 3.</p>
      <pre className="rounded-lg border border-border bg-surface p-4 font-mono text-xs text-muted">
        {health ? JSON.stringify(health, null, 2) : 'checking api…'}
      </pre>
    </main>
  );
}
