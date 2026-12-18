import { SearchForm } from '@/components/SearchForm';

function Snowflake({ x, y, size, opacity }: { x: number; y: number; size: number; opacity: number }) {
  return (
    <text x={x} y={y} fontSize={size} opacity={opacity} fill="#f0f9ff" textAnchor="middle">
      ❄
    </text>
  );
}

const snowflakes = [
  { x: 5, y: 10, size: 16, opacity: 0.15 }, { x: 15, y: 40, size: 10, opacity: 0.1 },
  { x: 25, y: 70, size: 14, opacity: 0.12 }, { x: 35, y: 20, size: 8, opacity: 0.08 },
  { x: 45, y: 55, size: 18, opacity: 0.15 }, { x: 55, y: 85, size: 12, opacity: 0.1 },
  { x: 65, y: 30, size: 10, opacity: 0.12 }, { x: 75, y: 65, size: 16, opacity: 0.08 },
  { x: 85, y: 15, size: 14, opacity: 0.15 }, { x: 95, y: 45, size: 8, opacity: 0.1 },
];

export default function Home() {
  return (
    <main className="min-h-screen relative flex items-center justify-center px-4 py-12">
      {/* Snowflake background */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="xMidYMid slice" viewBox="0 0 100 100">
        {snowflakes.map((s, i) => <Snowflake key={i} {...s} />)}
      </svg>

      <div className="relative z-10 w-full max-w-xl">
        <div className="bg-surface/80 backdrop-blur border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-text-primary mb-2">Katz ✈️</h1>
            <p className="text-text-muted">Your winter trip, sorted.</p>
          </div>
          <SearchForm />
        </div>
      </div>
    </main>
  );
}
