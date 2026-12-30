'use client';
import { FlightOffer, HotelOffer } from '@/lib/types';

interface TripTotalCardProps {
  flights: FlightOffer[];
  hotels: HotelOffer[];
  budget?: number;
}

export function TripTotalCard({ flights, hotels }: TripTotalCardProps) {
  if (!flights.length && !hotels.length) return null;

  // Pick best flight (fewest stops, then shortest duration)
  const bestFlight = flights.length
    ? [...flights].sort((a, b) => a.stops - b.stops || a.duration.localeCompare(b.duration))[0]
    : null;

  // Pick best hotel (most stars, then highest rating)
  const bestHotel = hotels.length
    ? [...hotels].sort((a, b) => b.stars - a.stars || (b.rating ?? 0) - (a.rating ?? 0))[0]
    : null;

  return (
    <div className="relative rounded-2xl border border-accent/20 bg-accent/5 p-5 fade-in">
      <span className="absolute top-4 right-4 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/8 border border-white/10 text-text-muted">
        Best combo
      </span>

      <h3 className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-3">
        Top picks for your trip
      </h3>

      <div className="space-y-2 mb-1">
        {bestFlight && (
          <div className="flex items-center gap-2 text-sm">
            <span>✈️</span>
            <span className="font-medium text-text-primary">{bestFlight.airline}</span>
            <span className="text-text-muted">·</span>
            <span className="text-text-muted">{bestFlight.stops === 0 ? 'Direct' : `${bestFlight.stops} stop`}</span>
            <span className="text-text-muted">·</span>
            <span className="text-text-muted">{bestFlight.duration}</span>
          </div>
        )}
        {bestHotel && (
          <div className="flex items-center gap-2 text-sm">
            <span>🏨</span>
            <span className="font-medium text-text-primary truncate max-w-[200px]">{bestHotel.name}</span>
            <span className="text-text-muted">·</span>
            <span className="text-warning text-xs">{'★'.repeat(bestHotel.stars)}</span>
          </div>
        )}
      </div>

      <p className="text-xs text-text-muted mt-3 pt-3 border-t border-white/8">
        Click a platform button on any card to check the latest prices and book.
      </p>
    </div>
  );
}
