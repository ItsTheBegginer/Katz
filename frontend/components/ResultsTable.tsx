'use client';
import { FlightOffer, HotelOffer, SearchParams } from '@/lib/types';
import { SourceBadge } from './SourceBadge';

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

// Platform config
const FLIGHT_PLATFORMS = [
  { name: 'MakeMyTrip',     icon: '🔴', cls: 'bg-red-500/10 text-red-400 border-red-500/25 hover:bg-red-500/20 hover:border-red-500/40' },
  { name: 'Goibibo',        icon: '🔵', cls: 'bg-blue-500/10 text-blue-400 border-blue-500/25 hover:bg-blue-500/20' },
  { name: 'Cleartrip',      icon: '🟠', cls: 'bg-orange-500/10 text-orange-400 border-orange-500/25 hover:bg-orange-500/20' },
  { name: 'Skyscanner',     icon: '🩵', cls: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/25 hover:bg-cyan-500/20' },
  { name: 'Google Flights', icon: '🟢', cls: 'bg-green-500/10 text-green-400 border-green-500/25 hover:bg-green-500/20' },
];

const HOTEL_PLATFORMS = [
  { name: 'MakeMyTrip',   icon: '🔴', cls: 'bg-red-500/10 text-red-400 border-red-500/25 hover:bg-red-500/20 hover:border-red-500/40' },
  { name: 'Booking.com',  icon: '🔷', cls: 'bg-sky-500/10 text-sky-400 border-sky-500/25 hover:bg-sky-500/20' },
  { name: 'Agoda',        icon: '🟣', cls: 'bg-purple-500/10 text-purple-400 border-purple-500/25 hover:bg-purple-500/20' },
];

function PlatformLink({ name, icon, url, cls }: { name: string; icon: string; url: string; cls: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm font-semibold transition-all duration-150 ${cls}`}
    >
      <span>{icon}</span>
      <span>{name}</span>
      <span className="opacity-50 text-xs">↗</span>
    </a>
  );
}

export function ResultsTable({ items, type, searchParams }: ResultsTableProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-4xl mb-4">🔍</div>
        <p className="text-text-muted">No results — try different dates or destination</p>
      </div>
    );
  }

  if (type === 'flight') {
    const flights = items as FlightOffer[];
    const fetchedAt = flights[0]?.fetchedAt ?? new Date().toISOString();
    const source = flights[0]?.source ?? 'api';

    // Summarise what's available
    const airlines = flights.map(f => f.airline).filter((a, i, arr) => arr.indexOf(a) === i);
    const hasDirects = flights.some(f => f.stops === 0);
    const minStops = Math.min(...flights.map(f => f.stops));
    const origin = flights[0]?.origin ?? searchParams?.origin ?? '';
    const destination = flights[0]?.destination ?? searchParams?.destination ?? '';
    const date = flights[0]?.departDate ?? searchParams?.checkin ?? '';

    // Build deep links from first flight (all flights same route/date)
    const deepLinks = flights[0]?.deepLinks;

    return (
      <div className="space-y-4">
        {/* Info banner */}
        <div className="px-4 py-3 rounded-xl bg-accent/8 border border-accent/20 text-xs text-accent/90 flex items-start gap-2">
          <span className="shrink-0 mt-0.5">💡</span>
          <span>
            We found <strong>{flights.length} flight options</strong> on this route.
            Click any platform below to see live prices and book the one that suits you.
          </span>
        </div>

        {/* Route summary card */}
        <div className="bg-surface border border-white/8 rounded-2xl p-5 fade-in">
          {/* Route header */}
          <div className="flex items-center gap-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-text-primary">{origin}</div>
                <div className="text-xs text-text-muted mt-0.5">Origin</div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="text-accent text-lg">✈</div>
                <div className="h-px w-16 bg-white/10" />
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-text-primary">{destination}</div>
                <div className="text-xs text-text-muted mt-0.5">Destination</div>
              </div>
            </div>
            <div className="ml-auto text-right">
              <div className="text-sm text-text-primary font-medium">{date}</div>
              <div className="text-xs text-text-muted mt-0.5">{searchParams?.adults ?? 1} passenger{(searchParams?.adults ?? 1) > 1 ? 's' : ''}</div>
            </div>
          </div>

          {/* Quick facts */}
          <div className="flex flex-wrap gap-2 mb-5">
            {hasDirects && (
              <span className="text-xs px-3 py-1.5 rounded-full bg-success/10 border border-success/20 text-success font-medium">
                ✈ Direct flights available
              </span>
            )}
            {!hasDirects && (
              <span className="text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-text-muted">
                Min {minStops} stop{minStops > 1 ? 's' : ''}
              </span>
            )}
            <span className="text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-text-muted">
              {airlines.length} airline{airlines.length > 1 ? 's' : ''}: {airlines.slice(0, 3).join(', ')}{airlines.length > 3 ? ` +${airlines.length - 3} more` : ''}
            </span>
            {flights.some(f => f.cancellation.toLowerCase().includes('free')) && (
              <span className="text-xs px-3 py-1.5 rounded-full bg-success/10 border border-success/20 text-success">
                ✓ Free cancellation options
              </span>
            )}
          </div>

          {/* Platform links */}
          <div>
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">
              Search &amp; book on your preferred platform
            </p>
            <div className="flex flex-wrap gap-2">
              {deepLinks && FLIGHT_PLATFORMS.map(p => {
                const url = p.name === 'MakeMyTrip'     ? deepLinks.makemytrip
                          : p.name === 'Goibibo'        ? (deepLinks.goibibo ?? '')
                          : p.name === 'Cleartrip'      ? (deepLinks.cleartrip ?? '')
                          : p.name === 'Skyscanner'     ? (deepLinks.skyscanner ?? '')
                          : p.name === 'Google Flights' ? (deepLinks.googleFlights ?? '')
                          : '';
                if (!url) return null;
                return <PlatformLink key={p.name} {...p} url={url} />;
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/5">
            <SourceBadge source={source} type="flight" />
            <span className="text-xs text-text-muted">route data fetched {timeAgo(fetchedAt)}</span>
          </div>
        </div>
      </div>
    );
  }

  // Hotels — keep individual cards since hotel data IS specific (actual hotel properties)
  const hotels = items as HotelOffer[];

  return (
    <div className="space-y-3">
      {/* Info banner */}
      <div className="px-4 py-3 rounded-xl bg-accent/8 border border-accent/20 text-xs text-accent/90 flex items-start gap-2">
        <span className="shrink-0 mt-0.5">💡</span>
        <span>
          Showing <strong>{hotels.length} hotels</strong> for your dates.
          Click a platform to check live prices and availability.
        </span>
      </div>

      {hotels.map(h => {
        const deepLinks = h.deepLinks;
        return (
          <div key={h.id}
            className="bg-surface border border-white/8 rounded-2xl p-4 hover:border-accent/30 hover:shadow-card-hover transition-all duration-150 fade-in">

            {/* Hotel info */}
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center text-lg shrink-0">
                🏨
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-text-primary truncate">{h.name}</div>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-xs text-warning">{'★'.repeat(h.stars)}</span>
                  {h.rating && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-warning/10 border border-warning/20 text-warning">
                      {h.rating}/10
                    </span>
                  )}
                  {h.cancellation.toLowerCase().includes('free') && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-success/10 border border-success/20 text-success">
                      ✓ Free cancel
                    </span>
                  )}
                </div>
                <div className="text-xs text-text-muted mt-1 flex items-center gap-2">
                  <span>📍 {h.location}</span>
                  <span>·</span>
                  <span>{h.checkIn} → {h.checkOut}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  {h.stars >= 3 && <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-text-muted">📶 WiFi</span>}
                  {h.stars >= 4 && <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-text-muted">🏊 Pool</span>}
                  {h.stars >= 5 && <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-text-muted">🍳 Breakfast</span>}
                </div>
              </div>
            </div>

            {/* Platform links */}
            <div className="mt-4">
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">
                Check price &amp; book on
              </p>
              <div className="flex flex-wrap gap-2">
                {HOTEL_PLATFORMS.map(p => {
                  const url = p.name === 'MakeMyTrip'  ? deepLinks.makemytrip
                            : p.name === 'Booking.com' ? (deepLinks.bookingCom ?? '')
                            : p.name === 'Agoda'       ? (deepLinks.agoda ?? '')
                            : '';
                  if (!url) return null;
                  return <PlatformLink key={p.name} {...p} url={url} />;
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/5">
              <SourceBadge source={h.source} />
              <span className="text-xs text-text-muted">fetched {timeAgo(h.fetchedAt)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
