import SystemStatus from './components/SystemStatus.jsx';

export default function App() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-8 px-6">
      <p className="font-mono text-sm text-accent">~/portfolio $ status --phase 0</p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Omkar Abhang</h1>
      <p className="max-w-xl text-lg text-muted">
        Backend & data engineer. I build IoT pipelines, APIs and the frontends on top of them.
        The new site is being built in public. Check back soon.
      </p>
      <SystemStatus />
    </main>
  );
}
