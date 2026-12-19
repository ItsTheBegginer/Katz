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

function AirlineAvatar({ airline }: { airline: string }) {
  const letter = airline.charAt(0).toUpperCase();
  const colors = ['bg-sky-500/20 text-sky-400', 'bg-indigo-500/20 text-indigo-400',
                  'bg-emerald-500/20 text-emerald-400', 'bg-amber-500/20 text-amber-400',
                  'bg-rose-500/20 text-rose-400', 'bg-violet-500/20 text-violet-400'];
  const color = colors[letter.charCodeAt(0) % colors.length];
  return (
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold border border-white/10 shrink-0 ${color}`}>
      {letter}
    </div>
  );
}

const platformColors: Record<string, string> = {
  MakeMyTrip: 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20',
  Goibibo:    'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20',
  Cleartrip:  'bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20',
  Skyscanner: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20',
  'Booking.com': 'bg-sky-500/10 text-sky-400 border-sky-500/20 hover:bg-sky-500/20',
  Agoda:      'bg-purple-500/10 text-purple-400 border-purple-500/20 hover:bg-purple-500/20',
};

function PlatformButton({ name, onClick }: { name: string; onClick: () => void }) {
  const cls = platformColors[name] ?? 'bg-white/5 text-text-muted border-white/10 hover:bg-white/10';
  return (
    <button onClick={onClick}
      className={`text-xs px-3 py-1.5 border rounded-full font-medium transition-all duration-150 ${cls}`}>
      {name} ↗
    </button>
  );
}

export function ResultsTable({ items, type }: ResultsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('price');
  const [filterStops, setFilterStops] = useState<number | null>(null);
  const [filterStars, setFilterStars] = useState<number | null>(null);
  const [filterCancellation, setFilterCancellation] = useState(false);
  const [modal, setModal] = useState<{ url: string; platform: string; oldPrice: number } | null>(null);

  const sorted = [...items].sort((a, b) => {
    if (sortKey === 'price') {
      const aP = type === 'flight' ? (a as FlightOffer).price : (a as HotelOffer).totalPrice;
      const bP = type === 'flight' ? (b as FlightOffer).price : (b as HotelOffer).totalPrice;
      return aP - bP;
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
    return (
      <div className="text-center py-16">
        <div className="text-4xl mb-4">🔍</div>
        <p className="text-text-muted">No results — try different dates or destination</p>
      </div>
    );
  }

  return (
    <div>
      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 mb-5 items-center">
        <select value={sortKey} onChange={e => setSortKey(e.target.value as SortKey)}
          className="bg-surface border border-white/10 text-text-primary text-xs rounded-full px-3 py-1.5 focus:outline-none focus:border-accent/60 cursor-pointer">
          <option value="price">Price ↑</option>
          {type === 'flight' && <>
            <option value="stops">Stops ↑</option>
            <option value="duration">Duration</option>
          </>}
          {type === 'hotel' && <>
            <option value="rating">Rating ↓</option>
            <option value="stars">Stars ↓</option>
          </>}
        </select>

        {type === 'flight' && [0, 1, 2].map(s => (
          <button key={s} onClick={() => setFilterStops(filterStops === s ? null : s)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-150 font-medium ${
              filterStops === s
                ? 'bg-accent/20 text-accent border-accent/40'
                : 'bg-transparent border-white/10 text-text-muted hover:border-white/30 hover:text-text-primary'
            }`}>
            {s === 0 ? 'Direct' : s === 1 ? '1 stop' : '2+ stops'}
          </button>
        ))}

        {type === 'hotel' && [3, 4, 5].map(s => (
          <button key={s} onClick={() => setFilterStars(filterStars === s ? null : s)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-150 font-medium ${
              filterStars === s
                ? 'bg-accent/20 text-accent border-accent/40'
                : 'bg-transparent border-white/10 text-text-muted hover:border-white/30 hover:text-text-primary'
            }`}>
            {'★'.repeat(s)}
          </button>
        ))}

        <button onClick={() => setFilterCancellation(!filterCancellation)}
          className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-150 font-medium ${
            filterCancellation
              ? 'bg-success/20 text-success border-success/40'
              : 'bg-transparent border-white/10 text-text-muted hover:border-white/30 hover:text-text-primary'
          }`}>
          Free cancel
        </button>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {sorted.map((item, idx) => {
          if (type === 'flight') {
            const f = item as FlightOffer;
            const isCheapest = idx === 0 && sortKey === 'price';
            const platforms = [
              { name: 'MakeMyTrip', url: f.deepLinks.makemytrip },
              { name: 'Goibibo',    url: f.deepLinks.goibibo ?? '' },
              { name: 'Cleartrip', url: f.deepLinks.cleartrip ?? '' },
              { name: 'Skyscanner',url: f.deepLinks.skyscanner ?? '' },
            ].filter(p => p.url);

            return (
              <div key={f.id}
                className="bg-surface border border-white/8 rounded-2xl p-4 hover:border-accent/30 hover:shadow-card-hover transition-all duration-150 fade-in">
                <div className="flex items-start gap-3">
                  <AirlineAvatar airline={f.airline} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <span className="font-semibold text-text-primary text-sm">{f.airline}</span>
                      {isCheapest && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-success/15 text-success border border-success/25 font-medium">
                          Cheapest
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-text-muted flex-wrap mt-1">
                      <span className="font-medium text-text-primary">{f.origin}</span>
                      <span>→</span>
                      <span className="font-medium text-text-primary">{f.destination}</span>
                      <span>·</span>
                      <span>{f.departDate}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-text-muted">
                        {f.duration}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-text-muted">
                        {f.stops === 0 ? 'Direct' : `${f.stops} stop${f.stops > 1 ? 's' : ''}`}
                      </span>
                      {f.cancellation.toLowerCase().includes('free') && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-success/10 border border-success/20 text-success">
                          Free cancel
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xl font-bold text-text-primary leading-none">
                      ₹{f.price.toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs text-text-muted mt-0.5">
                      {f.taxesIncluded ? 'incl. taxes' : '+ taxes'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5 flex-wrap gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <SourceBadge source={f.source} />
                    <span className="text-xs text-text-muted">checked {timeAgo(f.fetchedAt)}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {platforms.map(p => (
                      <PlatformButton key={p.name} name={p.name}
                        onClick={() => handlePlatformClick(p.url, p.name, f.fetchedAt, f.price)} />
                    ))}
                  </div>
                </div>
              </div>
            );
          } else {
            const h = item as HotelOffer;
            const isCheapest = idx === 0 && sortKey === 'price';
            const platforms = [
              { name: 'MakeMyTrip', url: h.deepLinks.makemytrip },
              { name: 'Booking.com',url: h.deepLinks.bookingCom ?? '' },
              { name: 'Agoda',      url: h.deepLinks.agoda ?? '' },
            ].filter(p => p.url);

            return (
              <div key={h.id}
                className="bg-surface border border-white/8 rounded-2xl p-4 hover:border-accent/30 hover:shadow-card-hover transition-all duration-150 fade-in">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo/15 border border-indigo/20 flex items-center justify-center text-base shrink-0">
                    🏨
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <span className="font-semibold text-text-primary text-sm truncate">{h.name}</span>
                      {isCheapest && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-success/15 text-success border border-success/25 font-medium">
                          Best value
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-text-muted mt-0.5">
                      {h.location} · {'★'.repeat(h.stars)}
                      {h.rating && <span className="ml-1 text-warning">{h.rating}/10</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-text-muted">
                        {h.checkIn} → {h.checkOut}
                      </span>
                      {h.cancellation.toLowerCase().includes('free') && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-success/10 border border-success/20 text-success">
                          Free cancel
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xl font-bold text-text-primary leading-none">
                      ₹{h.pricePerNight.toLocaleString('en-IN')}
                      <span className="text-xs font-normal text-text-muted">/night</span>
                    </div>
                    <div className="text-xs text-text-muted mt-0.5">
                      ₹{h.totalPrice.toLocaleString('en-IN')} total
                    </div>
                    <div className="text-xs text-text-muted">
                      {h.taxesIncluded ? 'incl. taxes' : '+ taxes'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5 flex-wrap gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <SourceBadge source={h.source} />
                    <span className="text-xs text-text-muted">checked {timeAgo(h.fetchedAt)}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {platforms.map(p => (
                      <PlatformButton key={p.name} name={p.name}
                        onClick={() => handlePlatformClick(p.url, p.name, h.fetchedAt, h.totalPrice)} />
                    ))}
                  </div>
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
