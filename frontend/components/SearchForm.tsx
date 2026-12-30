'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Preset { label: string; date: string; checkin: string; checkout: string; }

const PRESETS: Preset[] = [
  { label: '🎄 Christmas getaway', date: '2026-12-24', checkin: '2026-12-24', checkout: '2026-12-26' },
  { label: "🎆 New Year's trip",   date: '2026-12-29', checkin: '2026-12-29', checkout: '2027-01-01' },
  { label: '❄️ Winter escape',     date: '2027-01-10', checkin: '2027-01-10', checkout: '2027-01-13' },
];

// Indian cities with IATA codes
const INDIAN_CITIES = [
  { city: 'Delhi',          iata: 'DEL', label: 'Delhi (DEL)' },
  { city: 'Mumbai',         iata: 'BOM', label: 'Mumbai (BOM)' },
  { city: 'Bangalore',      iata: 'BLR', label: 'Bangalore (BLR)' },
  { city: 'Goa',            iata: 'GOI', label: 'Goa (GOI)' },
  { city: 'Chennai',        iata: 'MAA', label: 'Chennai (MAA)' },
  { city: 'Hyderabad',      iata: 'HYD', label: 'Hyderabad (HYD)' },
  { city: 'Kolkata',        iata: 'CCU', label: 'Kolkata (CCU)' },
  { city: 'Pune',           iata: 'PNQ', label: 'Pune (PNQ)' },
  { city: 'Ahmedabad',      iata: 'AMD', label: 'Ahmedabad (AMD)' },
  { city: 'Kochi',          iata: 'COK', label: 'Kochi (COK)' },
  { city: 'Jaipur',         iata: 'JAI', label: 'Jaipur (JAI)' },
  { city: 'Lucknow',        iata: 'LKO', label: 'Lucknow (LKO)' },
  { city: 'Chandigarh',     iata: 'IXC', label: 'Chandigarh (IXC)' },
  { city: 'Amritsar',       iata: 'ATQ', label: 'Amritsar (ATQ)' },
  { city: 'Varanasi',       iata: 'VNS', label: 'Varanasi (VNS)' },
  { city: 'Patna',          iata: 'PAT', label: 'Patna (PAT)' },
  { city: 'Bhubaneswar',    iata: 'BBI', label: 'Bhubaneswar (BBI)' },
  { city: 'Indore',         iata: 'IDR', label: 'Indore (IDR)' },
  { city: 'Nagpur',         iata: 'NAG', label: 'Nagpur (NAG)' },
  { city: 'Visakhapatnam',  iata: 'VTZ', label: 'Visakhapatnam (VTZ)' },
  { city: 'Thiruvananthapuram', iata: 'TRV', label: 'Thiruvananthapuram (TRV)' },
  { city: 'Coimbatore',     iata: 'CJB', label: 'Coimbatore (CJB)' },
  { city: 'Madurai',        iata: 'IXM', label: 'Madurai (IXM)' },
  { city: 'Srinagar',       iata: 'SXR', label: 'Srinagar (SXR)' },
  { city: 'Leh',            iata: 'IXL', label: 'Leh (IXL)' },
  { city: 'Guwahati',       iata: 'GAU', label: 'Guwahati (GAU)' },
  { city: 'Port Blair',     iata: 'IXZ', label: 'Port Blair (IXZ)' },
  { city: 'Bagdogra',       iata: 'IXB', label: 'Bagdogra (IXB)' },
  { city: 'Ranchi',         iata: 'IXR', label: 'Ranchi (IXR)' },
  { city: 'Raipur',         iata: 'RPR', label: 'Raipur (RPR)' },
];

function PlaneIcon() {
  return (
    <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}
function PersonIcon() {
  return (
    <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}
function RupeeIcon() {
  return (
    <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M9 7h6m0 10v-3m-3 3h.01M9 17h6m-6-4h6m2 5a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

// Searchable city dropdown component
interface CityDropdownProps {
  label: string;
  value: string; // IATA code
  onChange: (iata: string) => void;
  placeholder?: string;
}

function CityDropdown({ label, value, onChange, placeholder = 'Select city' }: CityDropdownProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = INDIAN_CITIES.find(c => c.iata === value);
  const filtered = query.length === 0
    ? INDIAN_CITIES
    : INDIAN_CITIES.filter(c =>
        c.city.toLowerCase().includes(query.toLowerCase()) ||
        c.iata.toLowerCase().includes(query.toLowerCase())
      );

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleSelect(iata: string) {
    onChange(iata);
    setQuery('');
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative">
      <label className="block text-xs font-medium text-text-muted mb-1.5">{label}</label>
      <div
        className="relative flex items-center w-full bg-background/60 border border-white/10 rounded-xl px-3 py-2.5 pl-9 cursor-pointer hover:border-white/20 focus-within:border-accent/60 focus-within:ring-1 focus-within:ring-accent/30 transition-all duration-150"
        onClick={() => setOpen(true)}
      >
        <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"><PlaneIcon /></span>
        {open ? (
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search city..."
            className="flex-1 bg-transparent text-text-primary text-sm placeholder:text-text-muted focus:outline-none"
          />
        ) : (
          <span className={`text-sm flex-1 ${selected ? 'text-text-primary' : 'text-text-muted'}`}>
            {selected ? (
              <span className="flex items-center gap-2">
                <span className="font-semibold text-accent">{selected.iata}</span>
                <span className="text-text-muted">·</span>
                <span>{selected.city}</span>
              </span>
            ) : placeholder}
          </span>
        )}
        <svg className="w-4 h-4 text-text-muted ml-1 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {open && (
        <div className="absolute z-50 mt-1 w-full bg-surface border border-white/10 rounded-xl shadow-xl overflow-hidden">
          <div className="max-h-56 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="px-4 py-3 text-sm text-text-muted">No cities found</div>
            ) : (
              filtered.map(c => (
                <button
                  key={c.iata}
                  type="button"
                  onClick={() => handleSelect(c.iata)}
                  className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 hover:bg-white/5 transition-colors ${
                    value === c.iata ? 'bg-accent/10 text-accent' : 'text-text-primary'
                  }`}
                >
                  <span className="font-mono font-semibold text-accent w-10 shrink-0">{c.iata}</span>
                  <span className="text-text-muted">·</span>
                  <span>{c.city}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const inputBase =
  'w-full bg-background/60 border border-white/10 rounded-xl px-3 py-2.5 pl-9 text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-all duration-150';

export function SearchForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    origin: 'DEL', destination: 'GOI', date: '', checkin: '', checkout: '', adults: 1, budget: '',
  });
  const [nlp, setNlp] = useState('');
  const [nlpLoading, setNlpLoading] = useState(false);
  const [error, setError] = useState('');

  function applyPreset(p: Preset) {
    setForm(f => ({ ...f, origin: 'DEL', destination: 'GOI', date: p.date, checkin: p.checkin, checkout: p.checkout }));
  }

  async function handleNlp() {
    if (!nlp.trim()) return;
    setNlpLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: nlp, mode: 'parse' }),
      });
      const data = await res.json();
      if (data.parsed) {
        const p = data.parsed;
        setForm(f => ({
          ...f,
          origin:      p.origin      || f.origin,
          destination: p.destination || f.destination,
          date:        p.checkin     || f.date,
          checkin:     p.checkin     || f.checkin,
          checkout:    p.checkout    || f.checkout,
          adults:      p.adults      || f.adults,
          budget:      p.budget ? String(p.budget) : f.budget,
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
    if (!form.origin || !form.destination) { setError('Please select origin and destination'); return; }
    if (form.origin === form.destination) { setError('Origin and destination cannot be the same'); return; }
    if (form.checkin && form.checkout && form.checkin >= form.checkout) {
      setError('Check-in must be before check-out'); return;
    }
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
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Preset pills */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map(p => (
          <button key={p.label} type="button" onClick={() => applyPreset(p)}
            className="gradient-border text-xs px-4 py-2 bg-white/5 border border-white/10 rounded-full text-text-muted hover:text-text-primary hover:bg-white/10 transition-all duration-150 font-medium">
            {p.label}
          </button>
        ))}
      </div>

      {/* Row 1: Origin + Destination */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <CityDropdown
          label="From"
          value={form.origin}
          onChange={iata => setForm(f => ({ ...f, origin: iata }))}
          placeholder="Select origin city"
        />
        <CityDropdown
          label="To"
          value={form.destination}
          onChange={iata => setForm(f => ({ ...f, destination: iata }))}
          placeholder="Select destination city"
        />
      </div>

      {/* Row 2: Dates + Guests + Budget */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-medium text-text-muted mb-1.5">Check-in</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"><CalendarIcon /></span>
            <input type="date" value={form.checkin}
              onChange={e => setForm(f => ({ ...f, checkin: e.target.value, date: e.target.value }))}
              className={inputBase} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-text-muted mb-1.5">Check-out</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"><CalendarIcon /></span>
            <input type="date" value={form.checkout}
              onChange={e => setForm(f => ({ ...f, checkout: e.target.value }))}
              className={inputBase} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-text-muted mb-1.5">Guests</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"><PersonIcon /></span>
            <input type="number" min={1} max={8} value={form.adults}
              onChange={e => setForm(f => ({ ...f, adults: parseInt(e.target.value) || 1 }))}
              className={inputBase} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-text-muted mb-1.5">Budget ₹</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"><RupeeIcon /></span>
            <input type="number" value={form.budget}
              onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
              placeholder="15000" className={inputBase} />
          </div>
        </div>
      </div>

      {/* NLP box */}
      <div>
        <label className="block text-xs font-medium text-text-muted mb-1.5">
          ✨ Or just describe your trip...
        </label>
        <div className="relative">
          <textarea
            value={nlp}
            onChange={e => setNlp(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleNlp(); } }}
            placeholder="Cheap Goa trip for 2 over Christmas, max ₹15k"
            rows={2}
            className="w-full bg-background/60 border border-white/10 rounded-xl px-4 py-3 text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-all duration-150 resize-none"
          />
          {nlp.trim() && (
            <button type="button" onClick={handleNlp} disabled={nlpLoading}
              className="absolute right-3 bottom-3 text-xs px-3 py-1 bg-accent/20 text-accent rounded-lg hover:bg-accent/30 transition-colors disabled:opacity-50 font-medium">
              {nlpLoading ? '...' : 'Fill →'}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="text-red-400 text-sm flex items-center gap-1.5">
          <span>⚠</span> {error}
        </p>
      )}

      {/* Submit */}
      <button type="submit"
        className="w-full bg-gradient-to-r from-accent to-indigo text-white font-semibold py-3.5 rounded-xl hover:-translate-y-0.5 hover:shadow-glow-blue active:translate-y-0 transition-all duration-150 text-base tracking-wide">
        Search flights &amp; hotels →
      </button>
    </form>
  );
}
