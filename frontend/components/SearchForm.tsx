'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Preset { label: string; date: string; checkin: string; checkout: string; }

const PRESETS: Preset[] = [
  { label: '🎄 Christmas getaway', date: '2026-12-24', checkin: '2026-12-24', checkout: '2026-12-26' },
  { label: "🎆 New Year's trip", date: '2026-12-29', checkin: '2026-12-29', checkout: '2027-01-01' },
  { label: '❄️ Winter escape', date: '2027-01-10', checkin: '2027-01-10', checkout: '2027-01-13' },
];

export function SearchForm() {
  const router = useRouter();
  const [form, setForm] = useState({ origin: '', destination: '', date: '', checkin: '', checkout: '', adults: 1, budget: '' });
  const [nlp, setNlp] = useState('');
  const [nlpLoading, setNlpLoading] = useState(false);
  const [error, setError] = useState('');

  function applyPreset(p: Preset) {
    setForm(f => ({ ...f, origin: 'DEL', destination: 'GOA', date: p.date, checkin: p.checkin, checkout: p.checkout }));
  }

  async function handleNlp() {
    if (!nlp.trim()) return;
    setNlpLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: nlp, mode: 'parse' })
      });
      const data = await res.json();
      if (data.parsed) {
        const p = data.parsed;
        setForm(f => ({
          ...f,
          origin: p.origin || f.origin,
          destination: p.destination || f.destination,
          date: p.checkin || f.date,
          checkin: p.checkin || f.checkin,
          checkout: p.checkout || f.checkout,
          adults: p.adults || f.adults,
          budget: p.budget ? String(p.budget) : f.budget,
        }));
      }
    } catch {
      // silently ignore parse errors
    } finally {
      setNlpLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.origin || !form.destination) { setError('Origin and destination are required'); return; }
    if (form.checkin && form.checkout && form.checkin >= form.checkout) { setError('Check-in must be before check-out'); return; }
    setError('');
    const params = new URLSearchParams({
      origin: form.origin,
      destination: form.destination,
      date: form.date || form.checkin,
      checkin: form.checkin,
      checkout: form.checkout,
      adults: String(form.adults),
      ...(form.budget ? { budget: form.budget } : {}),
    });
    router.push(`/results?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-wrap gap-2 mb-4">
        {PRESETS.map(p => (
          <button key={p.label} type="button" onClick={() => applyPreset(p)}
            className="text-sm px-4 py-2 bg-surface border border-accent/40 rounded-full text-accent hover:bg-accent/10 transition-colors">
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-text-muted mb-1">Origin (IATA code, e.g. DEL)</label>
          <input type="text" value={form.origin} onChange={e => setForm(f => ({ ...f, origin: e.target.value.toUpperCase() }))}
            placeholder="DEL" maxLength={3}
            className="w-full bg-background border border-white/20 rounded-lg px-3 py-2 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Destination (IATA code, e.g. GOA)</label>
          <input type="text" value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value.toUpperCase() }))}
            placeholder="GOA" maxLength={3}
            className="w-full bg-background border border-white/20 rounded-lg px-3 py-2 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Check-in date</label>
          <input type="date" value={form.checkin} onChange={e => setForm(f => ({ ...f, checkin: e.target.value, date: e.target.value }))}
            className="w-full bg-background border border-white/20 rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-accent" />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Check-out date</label>
          <input type="date" value={form.checkout} onChange={e => setForm(f => ({ ...f, checkout: e.target.value }))}
            className="w-full bg-background border border-white/20 rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-accent" />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Guests (1–8)</label>
          <input type="number" min={1} max={8} value={form.adults} onChange={e => setForm(f => ({ ...f, adults: parseInt(e.target.value) || 1 }))}
            className="w-full bg-background border border-white/20 rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-accent" />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1">Budget ₹ (optional)</label>
          <input type="number" value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
            placeholder="15000"
            className="w-full bg-background border border-white/20 rounded-lg px-3 py-2 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" />
        </div>
      </div>

      <div>
        <label className="block text-xs text-text-muted mb-1">Describe your trip (AI fills the form)</label>
        <div className="flex gap-2">
          <input type="text" value={nlp} onChange={e => setNlp(e.target.value)}
            placeholder="Cheap Goa trip for 2 over Christmas, max ₹15k"
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleNlp(); } }}
            className="flex-1 bg-background border border-white/20 rounded-lg px-3 py-2 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent" />
          <button type="button" onClick={handleNlp} disabled={nlpLoading}
            className="px-4 py-2 bg-surface border border-white/20 rounded-lg text-text-muted hover:border-accent hover:text-accent transition-colors disabled:opacity-50">
            {nlpLoading ? '...' : 'Fill'}
          </button>
        </div>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button type="submit"
        className="w-full bg-accent text-background font-semibold py-3 rounded-xl hover:bg-sky-400 transition-colors text-lg">
        Search flights &amp; hotels →
      </button>
    </form>
  );
}
