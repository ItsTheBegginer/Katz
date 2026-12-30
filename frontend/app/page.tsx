import { SearchForm } from '@/components/SearchForm';

export default function Home() {
  return (
    <main className="hero-bg relative min-h-screen flex flex-col items-center justify-center px-4 py-16 overflow-hidden">
      {/* Floating snowflakes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <span className="snowflake">❄</span>
        <span className="snowflake">❅</span>
        <span className="snowflake">❆</span>
        <span className="snowflake">❄</span>
        <span className="snowflake">❅</span>
        <span className="snowflake">❆</span>
        <span className="snowflake">❄</span>
        <span className="snowflake">❅</span>
      </div>

      {/* Ambient glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-katz-indigo/5 rounded-full blur-3xl pointer-events-none" />

      {/* Hero content */}
      <div className="relative z-10 w-full max-w-2xl fade-in">
        {/* Badge */}
        <div className="flex justify-center mb-6">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-text-muted font-medium">
            <span className="pulse-dot green" />
            Live flight &amp; hotel prices · Powered by LiteAPI
          </span>
        </div>

        {/* Headline */}
        <div className="text-center mb-10">
          <h1 className="text-5xl sm:text-6xl font-bold text-text-primary leading-tight mb-4 tracking-tight">
            Find your perfect{' '}
            <span className="gradient-text">winter escape</span>
          </h1>
          <p className="text-lg text-text-muted max-w-md mx-auto leading-relaxed">
            Flights + hotels, side by side.{' '}
            <span className="text-text-primary/70">No tabs. No guessing.</span>
          </p>
        </div>

        {/* Search card */}
        <div className="glass-card rounded-2xl p-6 sm:p-8 shadow-card">
          <SearchForm />
        </div>

        {/* Footer hint */}
        <p className="text-center text-xs text-text-muted mt-6 opacity-60">
          Prices from MakeMyTrip, Goibibo, Cleartrip &amp; more · AI verdict by Katz 🤖
        </p>
      </div>
    </main>
  );
}
