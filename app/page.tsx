import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-bg-primary flex flex-col items-center justify-center gap-6">
      <div className="text-center">
        <h1 className="font-data text-4xl tracking-[0.3em] text-accent-green-bright mb-2">
          VECTR
        </h1>
        <p className="font-body text-text-secondary text-sm tracking-wide">
          Precision archery performance analytics
        </p>
      </div>

      <Link
        href="/build"
        className="
          font-data text-[10px] tracking-[0.2em] uppercase
          px-6 py-3 rounded border
          border-accent-green/60 text-accent-green-bright
          hover:bg-accent-green/10 hover:shadow-glow-green
          transition-all duration-200
        "
      >
        Open Builder →
      </Link>
    </main>
  );
}
