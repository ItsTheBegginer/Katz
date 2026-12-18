'use client';
import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ResultsTable } from '@/components/ResultsTable';
import { BuddyPanel } from '@/components/BuddyPanel';
import { TripTotalCard } from '@/components/TripTotalCard';
import { FlightOffer, HotelOffer, BuddyResponse, SearchParams, SearchResponse } from '@/lib/types';
import { sampleFlights, sampleHotels } from '@/lib/sampleData';

function ResultsContent() {
  const searchParamsHook = useSearchParams();
  const router = useRouter();
  const [flights, setFlights] = useState<FlightOffer[]>([]);
  const [hotels, setHotels] = useState<HotelOffer[]>([]);
  const [buddy, setBuddy] = useState<BuddyResponse | null>(null);
  const [buddyLoading, setBuddyLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'flights' | 'hotels'>('flights');
  const [cacheKey, setCacheKey] = useState('');

  const searchParams: SearchParams = {
    origin: searchParamsHook.get('origin') || 'DEL',
    destination: searchParamsHook.get('destination') || 'GOA',
    date: searchParamsHook.get('date') || searchParamsHook.get('checkin') || '2026-12-24',
    checkin: searchParamsHook.get('checkin') || '2026-12-24',
    checkout: searchParamsHook.get('checkout') || '2026-12-26',
    adults: parseInt(searchParamsHook.get('adults') || '1'),
    budget: searchParamsHook.get('budget') ? parseInt(searchParamsHook.get('budget')!) : undefined,
    city: searchParamsHook.get('destination') || 'Goa',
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
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: SearchResponse = await res.json();
      setFlights(data.flights || sampleFlights);
      setHotels(data.hotels || sampleHotels);
      setCacheKey(data.cacheKey || '');
      if (data.flights.length === 0 && data.hotels.length === 0) {
        setFlights(sampleFlights);
        setHotels(sampleHotels);
      }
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
      const msg = message || `I'm planning a trip from ${searchParams.origin} to ${searchParams.destination}, checking in ${searchParams.checkin} and checking out ${searchParams.checkout} for ${searchParams.adults} adult(s). What's the best option?`;
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, searchParams })
      });
      const data: BuddyResponse = await res.json();
      setBuddy(data);
    } catch {
      setBuddy({ verdict: 'Katz is warming up — Bedrock not connected locally. Sample verdict: SpiceJet at ₹3,900 is cheapest but has 1 stop. Air India at ₹5,800 includes free cancellation and direct flight.', proscons: ['SpiceJet: cheapest fare, 1 stop, non-refundable', 'Air India: direct, free cancellation, taxes included'] });
    } finally {
      setBuddyLoading(false);
    }
  }, [searchParams.origin, searchParams.destination, searchParams.checkin, searchParams.checkout, searchParams.adults]); // eslint-disable-line react-hooks/exhaustive-deps

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!loading && (flights.length > 0 || hotels.length > 0)) fetchBuddy(); }, [loading]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => router.push('/')} className="text-accent hover:underline text-sm">← Katz ✈️</button>
          <div className="text-text-muted text-sm">
            {searchParams.origin} → {searchParams.destination} · {searchParams.checkin} to {searchParams.checkout} · {searchParams.adults} guest{searchParams.adults > 1 ? 's' : ''}
          </div>
          <button onClick={() => fetchData(true)}
            className="text-sm px-4 py-1.5 bg-surface border border-white/20 rounded-lg text-text-muted hover:border-accent hover:text-accent transition-colors">
            🔄 Refresh
          </button>
        </div>

        {error && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 mb-4 text-amber-400 text-sm">
            ⚠ {error}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main area */}
          <div className="flex-1">
            {/* Trip total */}
            {!loading && <div className="mb-4"><TripTotalCard flights={flights} hotels={hotels} budget={searchParams.budget} /></div>}

            {/* Tabs */}
            <div className="flex gap-1 mb-4 bg-surface rounded-xl p-1 w-fit">
              {(['flights', 'hotels'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab ? 'bg-accent text-background' : 'text-text-muted hover:text-text-primary'
                  }`}>
                  {tab === 'flights' ? '✈ Flights' : '🏨 Hotels'}
                  {!loading && (
                    <span className="ml-1 text-xs opacity-70">({tab === 'flights' ? flights.length : hotels.length})</span>
                  )}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-surface border border-white/10 rounded-xl p-4 animate-pulse">
                    <div className="h-4 bg-white/10 rounded w-1/3 mb-2" />
                    <div className="h-3 bg-white/10 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <ResultsTable
                items={activeTab === 'flights' ? flights : hotels}
                type={activeTab === 'flights' ? 'flight' : 'hotel'}
                searchParams={searchParams}
              />
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:w-80 lg:flex-shrink-0">
            <BuddyPanel
              buddy={buddy}
              loading={buddyLoading}
              searchParams={searchParams}
              onChat={(msg) => fetchBuddy(msg)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-text-muted">Loading...</div>}>
      <ResultsContent />
    </Suspense>
  );
}
