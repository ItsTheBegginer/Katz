'use client';
import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ResultsTable } from '@/components/ResultsTable';
import { BuddyPanel } from '@/components/BuddyPanel';
import { TripTotalCard } from '@/components/TripTotalCard';
import { FlightOffer, HotelOffer, BuddyResponse, SearchParams, SearchResponse } from '@/lib/types';
import { sampleFlights, sampleHotels } from '@/lib/sampleData';

/* ─── Filters panel ─────────────────────────────────────────────────────── */
interface FiltersState {
  maxPrice: number;
  stops: number | null;
  stars: number | null;
  freeCancelOnly: boolean;
}

function FiltersPanel({
  type, filters, onChange,
}: {
  type: 'flights' | 'hotels';
  filters: FiltersState;
  onChange: (f: FiltersState) => void;
}) {
  return (
    <aside className="bg-surface border border-white/8 rounded-2xl p-5 space-y-5 sticky top-6">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-text-muted">Filters</h3>

      {/* Price range */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-medium text-text-primary">Max price</span>
          <span className="text-xs text-accent font-semibold">
            {filters.maxPrice >= 200000 ? 'Any' : `₹${filters.maxPrice.toLocaleString('en-IN')}`}
          </span>
        </div>
        <input type="range" min={5000} max={200000} step={5000}
          value={filters.maxPrice}
          onChange={e => onChange({ ...filters, maxPrice: parseInt(e.target.value) })}
          className="w-full" />
      </div>

      {/* Stops (flights only) */}
      {type === 'flights' && (
        <div>
          <p className="text-xs font-medium text-text-primary mb-2">Stops</p>
          <div className="flex flex-col gap-1.5">
            {[0, 1, 2].map(s => (
              <button key={s}
                onClick={() => onChange({ ...filters, stops: filters.stops === s ? null : s })}
                className={`text-xs px-3 py-1.5 rounded-lg border text-left transition-all duration-150 ${
                  filters.stops === s
                    ? 'bg-accent/15 text-accent border-accent/30'
                    : 'bg-transparent border-white/8 text-text-muted hover:border-white/20 hover:text-text-primary'
                }`}>
                {s === 0 ? 'Direct only' : s === 1 ? '1 stop' : '2+ stops'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stars (hotels only) */}
      {type === 'hotels' && (
        <div>
          <p className="text-xs font-medium text-text-primary mb-2">Star rating</p>
          <div className="flex flex-col gap-1.5">
            {[3, 4, 5].map(s => (
              <button key={s}
                onClick={() => onChange({ ...filters, stars: filters.stars === s ? null : s })}
                className={`text-xs px-3 py-1.5 rounded-lg border text-left transition-all duration-150 ${
                  filters.stars === s
                    ? 'bg-accent/15 text-accent border-accent/30'
                    : 'bg-transparent border-white/8 text-text-muted hover:border-white/20 hover:text-text-primary'
                }`}>
                {'★'.repeat(s)} {s === 5 ? '5-star' : s === 4 ? '4-star' : '3-star'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Free cancellation */}
      <div>
        <button
          onClick={() => onChange({ ...filters, freeCancelOnly: !filters.freeCancelOnly })}
          className={`w-full text-xs px-3 py-2 rounded-lg border transition-all duration-150 text-left font-medium ${
            filters.freeCancelOnly
              ? 'bg-success/15 text-success border-success/30'
              : 'bg-transparent border-white/8 text-text-muted hover:border-white/20 hover:text-text-primary'
          }`}>
          {filters.freeCancelOnly ? '✓ ' : ''}Free cancellation
        </button>
      </div>
    </aside>
  );
}

/* ─── Skeleton loader ───────────────────────────────────────────────────── */
function CardSkeleton() {
  return (
    <div className="bg-surface border border-white/8 rounded-2xl p-4 space-y-3">
      <div className="flex gap-3">
        <div className="skeleton-shimmer w-9 h-9 rounded-xl bg-white/5" />
        <div className="flex-1 space-y-2">
          <div className="skeleton-shimmer h-3 rounded-full bg-white/5 w-1/3" />
          <div className="skeleton-shimmer h-2.5 rounded-full bg-white/5 w-1/2" />
          <div className="skeleton-shimmer h-2.5 rounded-full bg-white/5 w-2/5" />
        </div>
        <div className="space-y-2">
          <div className="skeleton-shimmer h-5 rounded bg-white/5 w-20" />
          <div className="skeleton-shimmer h-2.5 rounded bg-white/5 w-16" />
        </div>
      </div>
    </div>
  );
}

/* ─── Main results content ──────────────────────────────────────────────── */
function ResultsContent() {
  const searchParamsHook = useSearchParams();
  const router = useRouter();

  const [flights, setFlights]       = useState<FlightOffer[]>([]);
  const [hotels, setHotels]         = useState<HotelOffer[]>([]);
  const [buddy, setBuddy]           = useState<BuddyResponse | null>(null);
  const [buddyLoading, setBuddyLoading] = useState(false);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [activeTab, setActiveTab]   = useState<'flights' | 'hotels'>('flights');
  const [cacheKey, setCacheKey]     = useState('');
  const [filters, setFilters]       = useState<FiltersState>({
    maxPrice: 200000, stops: null, stars: null, freeCancelOnly: false,
  });
  const [buddyOpen, setBuddyOpen]   = useState(false); // mobile bottom sheet toggle

  const searchParams: SearchParams = {
    origin:      searchParamsHook.get('origin')      || 'DEL',
    destination: searchParamsHook.get('destination') || 'GOA',
    date:        searchParamsHook.get('date')         || searchParamsHook.get('checkin') || '2026-12-24',
    checkin:     searchParamsHook.get('checkin')      || '2026-12-24',
    checkout:    searchParamsHook.get('checkout')     || '2026-12-26',
    adults:      parseInt(searchParamsHook.get('adults') || '1'),
    budget:      searchParamsHook.get('budget') ? parseInt(searchParamsHook.get('budget')!) : undefined,
    city:        searchParamsHook.get('destination')  || 'Goa',
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchData = useCallback(async (refresh = false) => {
    setLoading(true);
    setError('');
    try {
      const body = { ...searchParams, ...(refresh && cacheKey ? { bustCache: cacheKey } : {}) };
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: SearchResponse = await res.json();
      setFlights(data.flights.length > 0 ? data.flights : sampleFlights);
      setHotels(data.hotels.length > 0 ? data.hotels : sampleHotels);
      setCacheKey(data.cacheKey || '');
    } catch {
      setError("Couldn't reach LiteAPI — showing sample data");
      setFlights(sampleFlights);
      setHotels(sampleHotels);
    } finally {
      setLoading(false);
    }
  }, [searchParams.origin, searchParams.destination, searchParams.checkin, searchParams.checkout, searchParams.adults, cacheKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchBuddy = useCallback(async (message?: string) => {
    setBuddyLoading(true);
    try {
      const msg = message || `I'm planning a trip from ${searchParams.origin} to ${searchParams.destination}, checking in ${searchParams.checkin} and out ${searchParams.checkout} for ${searchParams.adults} adult(s). What's the best option?`;
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, searchParams }),
      });
      const data: BuddyResponse = await res.json();
      setBuddy(data);
    } catch {
      setBuddy({
        verdict: 'Katz is warming up — Bedrock not connected locally. Sample verdict: SpiceJet at ₹3,900 is cheapest but has 1 stop. Air India at ₹5,800 includes free cancellation and direct flight.',
        proscons: ['SpiceJet: cheapest fare, 1 stop, non-refundable', 'Air India: direct, free cancellation, taxes included'],
      });
    } finally {
      setBuddyLoading(false);
    }
  }, [searchParams.origin, searchParams.destination, searchParams.checkin, searchParams.checkout, searchParams.adults]); // eslint-disable-line react-hooks/exhaustive-deps

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!loading && (flights.length > 0 || hotels.length > 0)) fetchBuddy(); }, [loading]);

  /* Apply filter-panel filters to the items passed to ResultsTable */
  function applyFilters(items: FlightOffer[] | HotelOffer[]) {
    return items.filter(item => {
      if (activeTab === 'flights') {
        const f = item as FlightOffer;
        if (f.price > filters.maxPrice) return false;
        if (filters.stops !== null && f.stops !== filters.stops) return false;
        if (filters.freeCancelOnly && !f.cancellation.toLowerCase().includes('free')) return false;
      } else {
        const h = item as HotelOffer;
        if (h.totalPrice > filters.maxPrice) return false;
        if (filters.stars !== null && h.stars !== filters.stars) return false;
        if (filters.freeCancelOnly && !h.cancellation.toLowerCase().includes('free')) return false;
      }
      return true;
    });
  }

  const displayItems = activeTab === 'flights'
    ? applyFilters(flights) as FlightOffer[]
    : applyFilters(hotels) as HotelOffer[];

  return (
    <div className="min-h-screen bg-background">
      {/* Top nav */}
      <div className="border-b border-white/8 bg-surface/50 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <button onClick={() => router.push('/')}
            className="flex items-center gap-2 text-text-muted hover:text-accent transition-colors text-sm font-medium">
            <span>←</span>
            <span className="hidden sm:inline">Katz ✈️</span>
          </button>

          <div className="flex items-center gap-1.5 text-xs text-text-muted bg-white/5 border border-white/8 rounded-full px-3 py-1.5 max-w-xs truncate">
            <span className="text-text-primary font-medium">{searchParams.origin}</span>
            <span>→</span>
            <span className="text-text-primary font-medium">{searchParams.destination}</span>
            <span>·</span>
            <span>{searchParams.checkin}</span>
            <span>–</span>
            <span>{searchParams.checkout}</span>
            <span>·</span>
            <span>{searchParams.adults} guest{searchParams.adults > 1 ? 's' : ''}</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile buddy toggle */}
            <button onClick={() => setBuddyOpen(o => !o)}
              className="md:hidden text-xs px-3 py-1.5 bg-katz-indigo/15 border border-katz-indigo/25 text-indigo rounded-full font-medium">
              🤖 Katz
            </button>
            <button onClick={() => fetchData(true)}
              className="text-xs px-3 py-1.5 bg-surface border border-white/10 rounded-full text-text-muted hover:border-accent/50 hover:text-accent transition-all duration-150">
              🔄 Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="max-w-screen-xl mx-auto px-4 pt-4">
          <div className="bg-warning/8 border border-warning/25 rounded-xl px-4 py-2.5 text-warning text-sm flex items-center gap-2">
            <span>⚠</span> {error}
          </div>
        </div>
      )}

      {/* Three-column layout */}
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="flex gap-5 items-start">

          {/* Left: Filters (hidden on mobile) */}
          <div className="hidden lg:block w-52 shrink-0">
            <FiltersPanel type={activeTab} filters={filters} onChange={setFilters} />
          </div>

          {/* Center: Main results */}
          <div className="flex-1 min-w-0">
            {/* Trip total */}
            {!loading && (
              <div className="mb-4">
                <TripTotalCard flights={flights} hotels={hotels} budget={searchParams.budget} />
              </div>
            )}

            {/* Tab bar */}
            <div className="flex gap-1 mb-5 bg-surface border border-white/8 rounded-2xl p-1 w-fit">
              {(['flights', 'hotels'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
                    activeTab === tab
                      ? 'bg-gradient-to-r from-accent to-indigo text-white shadow-glow-blue'
                      : 'text-text-muted hover:text-text-primary'
                  }`}>
                  {tab === 'flights' ? '✈️' : '🏨'}
                  <span className="capitalize">{tab}</span>
                  {!loading && (
                    <span className={`text-xs rounded-full px-1.5 py-0.5 ml-0.5 ${
                      activeTab === tab ? 'bg-white/20' : 'bg-white/8'
                    }`}>
                      {tab === 'flights' ? flights.length : hotels.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Results */}
            {loading ? (
              <div className="space-y-3">
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </div>
            ) : (
              <ResultsTable
                items={displayItems}
                type={activeTab === 'flights' ? 'flight' : 'hotel'}
                searchParams={searchParams}
              />
            )}
          </div>

          {/* Right: Buddy panel (desktop) */}
          <div className="hidden md:block w-80 shrink-0">
            <div className="sticky top-20">
              <BuddyPanel
                buddy={buddy}
                loading={buddyLoading}
                searchParams={searchParams}
                onChat={msg => fetchBuddy(msg)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile buddy bottom sheet — single instance, CSS transform show/hide */}
      <div
        className={`md:hidden fixed inset-0 z-40 flex flex-col justify-end transition-all duration-200 ${buddyOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
        aria-hidden={!buddyOpen}
      >
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-200 ${buddyOpen ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setBuddyOpen(false)}
        />
        <div className={`relative bg-surface border-t border-white/10 rounded-t-2xl max-h-[75vh] flex flex-col transition-transform duration-300 ${buddyOpen ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="flex justify-center pt-3 pb-1 shrink-0">
            <div className="w-10 h-1 rounded-full bg-white/20" />
          </div>
          <div className="flex-1 overflow-y-auto">
            <BuddyPanel
              buddy={buddy}
              loading={buddyLoading}
              searchParams={searchParams}
              onChat={msg => { fetchBuddy(msg); setBuddyOpen(false); }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="flex items-center gap-1.5 justify-center mb-3">
            <span className="bounce-dot" />
            <span className="bounce-dot" />
            <span className="bounce-dot" />
          </div>
          <p className="text-text-muted text-sm">Loading results...</p>
        </div>
      </div>
    }>
      <ResultsContent />
    </Suspense>
  );
}
