'use client';
import { useState } from 'react';
import { FlightOffer, HotelOffer, SearchParams } from '@/lib/types';
import { SourceBadge } from './SourceBadge';
import { PriceCheckModal } from './PriceCheckModal';

type SortKey = 'price' | 'duration' | 'stops' | 'rating' | 'stars';

interface ResultsTableProps {
  items: FlightOffer[] | HotelOffer[];
  type: 'flight' | 'hotel';
  searchParams: SearchParams | null;
}

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

export function ResultsTable({ items, type }: ResultsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('price');
  const [filterStops, setFilterStops] = useState<number | null>(null);
  const [filterStars, setFilterStars] = useState<number | null>(null);
  const [filterCancellation, setFilterCancellation] = useState(false);
  const [modal, setModal] = useState<{ url: string; platform: string; oldPrice: number } | null>(null);

  const sorted = [...items].sort((a, b) => {
    if (sortKey === 'price') {
      const aPrice = type === 'flight' ? (a as FlightOffer).price : (a as HotelOffer).totalPrice;
      const bPrice = type === 'flight' ? (b as FlightOffer).price : (b as HotelOffer).totalPrice;
      return aPrice - bPrice;
    }
    if (sortKey === 'stops' && type === 'flight') return (a as FlightOffer).stops - (b as FlightOffer).stops;
    if (sortKey === 'duration' && type === 'flight') return (a as FlightOffer).duration.localeCompare((b as FlightOffer).duration);
    if (sortKey === 'rating' && type === 'hotel') return ((b as HotelOffer).rating ?? 0) - ((a as HotelOffer).rating ?? 0);
    if (sortKey === 'stars' && type === 'hotel') return (b as HotelOffer).stars - (a as HotelOffer).stars;
    return 0;
  }).filter(item => {
    if (filterCancellation && !item.cancellation.toLowerCase().includes('free')) return false;
    if (type === 'flight' && filterStops !== null && (item as FlightOffer).stops !== filterStops) return false;
    if (type === 'hotel' && filterStars !== null && (item as HotelOffer).stars !== filterStars) return false;
    return true;
  });

  function handlePlatformClick(url: string, platform: string, fetchedAt: string, price: number) {
    const ageMin = (Date.now() - new Date(fetchedAt).getTime()) / 60000;
    if (ageMin > 10) {
      setModal({ url, platform, oldPrice: price });
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  if (items.length === 0) {
    return <div className="text-text-muted text-sm py-8 text-center">No results found — try different dates or destinations</div>;
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <select
          value={sortKey}
          onChange={e => setSortKey(e.target.value as SortKey)}
          className="bg-surface border border-white/20 text-text-primary text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-accent"
        >
          <option value="price">Sort: Price</option>
          {type === 'flight' && <>
            <option value="stops">Sort: Stops</option>
            <option value="duration">Sort: Duration</option>
          </>}
          {type === 'hotel' && <>
            <option value="rating">Sort: Rating</option>
            <option value="stars">Sort: Stars</option>
          </>}
        </select>
        {type === 'flight' && [0, 1, 2].map(s => (
          <button key={s}
            onClick={() => setFilterStops(filterStops === s ? null : s)}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              filterStops === s ? 'bg-accent text-background border-accent' : 'bg-surface border-white/20 text-text-muted hover:border-accent'
            }`}>
            {s === 0 ? 'Direct' : s === 1 ? '1 stop' : '2+ stops'}
          </button>
        ))}
        {type === 'hotel' && [3, 4, 5].map(s => (
          <button key={s}
            onClick={() => setFilterStars(filterStars === s ? null : s)}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              filterStars === s ? 'bg-accent text-background border-accent' : 'bg-surface border-white/20 text-text-muted hover:border-accent'
            }`}>
            {'★'.repeat(s)}
          </button>
        ))}
        <button
          onClick={() => setFilterCancellation(!filterCancellation)}
          className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
            filterCancellation ? 'bg-green-500/20 text-green-400 border-green-500/40' : 'bg-surface border-white/20 text-text-muted hover:border-accent'
          }`}>
          Free cancellation
        </button>
      </div>

      {/* Results */}
      <div className="space-y-3">
        {sorted.map((item) => {
          if (type === 'flight') {
            const f = item as FlightOffer;
            const platforms = [
              { name: 'MakeMyTrip', url: f.deepLinks.makemytrip },
              { name: 'Goibibo', url: f.deepLinks.goibibo ?? '' },
              { name: 'Cleartrip', url: f.deepLinks.cleartrip ?? '' },
              { name: 'Skyscanner', url: f.deepLinks.skyscanner ?? '' },
            ].filter(p => p.url);
            return (
              <div key={f.id} className="bg-surface border border-white/10 rounded-xl p-4 hover:border-accent/40 transition-colors">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-text-primary">{f.airline}</span>
                      <SourceBadge source={f.source} />
                    </div>
                    <div className="text-sm text-text-muted">{f.origin} → {f.destination} · {f.departDate}</div>
                    <div className="text-sm text-text-muted mt-1">{f.duration} · {f.stops === 0 ? 'Direct' : `${f.stops} stop${f.stops > 1 ? 's' : ''}`}</div>
                    <div className="text-xs text-text-muted mt-1">{f.cancellation} · checked {timeAgo(f.fetchedAt)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-text-primary">₹{f.price.toLocaleString('en-IN')}</div>
                    <div className="text-xs text-text-muted">{f.taxesIncluded ? 'incl. taxes' : '+ taxes'}</div>
                    <div className="text-xs text-text-muted mt-1">Sandbox fare · may differ</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {platforms.map(p => (
                    <button key={p.name}
                      onClick={() => handlePlatformClick(p.url, p.name, f.fetchedAt, f.price)}
                      className="text-xs px-3 py-1.5 bg-background border border-white/20 rounded-lg text-accent hover:border-accent hover:bg-accent/10 transition-colors">
                      {p.name} ↗
                    </button>
                  ))}
                </div>
              </div>
            );
          } else {
            const h = item as HotelOffer;
            const platforms = [
              { name: 'MakeMyTrip', url: h.deepLinks.makemytrip },
              { name: 'Booking.com', url: h.deepLinks.bookingCom ?? '' },
              { name: 'Agoda', url: h.deepLinks.agoda ?? '' },
            ].filter(p => p.url);
            return (
              <div key={h.id} className="bg-surface border border-white/10 rounded-xl p-4 hover:border-accent/40 transition-colors">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-text-primary">{h.name}</span>
                      <SourceBadge source={h.source} />
                    </div>
                    <div className="text-sm text-text-muted">{h.location} · {'★'.repeat(h.stars)}</div>
                    {h.rating && <div className="text-sm text-text-muted mt-1">Rating: {h.rating}/10</div>}
                    <div className="text-xs text-text-muted mt-1">{h.cancellation} · checked {timeAgo(h.fetchedAt)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-text-primary">₹{h.pricePerNight.toLocaleString('en-IN')}<span className="text-sm font-normal text-text-muted">/night</span></div>
                    <div className="text-sm text-text-muted">₹{h.totalPrice.toLocaleString('en-IN')} total</div>
                    <div className="text-xs text-text-muted">{h.taxesIncluded ? 'incl. taxes' : '+ taxes'}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {platforms.map(p => (
                    <button key={p.name}
                      onClick={() => handlePlatformClick(p.url, p.name, h.fetchedAt, h.totalPrice)}
                      className="text-xs px-3 py-1.5 bg-background border border-white/20 rounded-lg text-accent hover:border-accent hover:bg-accent/10 transition-colors">
                      {p.name} ↗
                    </button>
                  ))}
                </div>
              </div>
            );
          }
        })}
      </div>

      {modal && (
        <PriceCheckModal
          oldPrice={modal.oldPrice}
          newPrice={modal.oldPrice}
          platform={modal.platform}
          url={modal.url}
          onContinue={() => { window.open(modal.url, '_blank', 'noopener,noreferrer'); setModal(null); }}
          onCancel={() => setModal(null)}
        />
      )}
    </div>
  );
}
