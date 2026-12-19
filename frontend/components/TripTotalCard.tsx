'use client';
import { FlightOffer, HotelOffer } from '@/lib/types';

interface TripTotalCardProps {
  flights: FlightOffer[];
  hotels: HotelOffer[];
  budget?: number;
}

export function TripTotalCard({ flights, hotels, budget }: TripTotalCardProps) {
  const cheapestFlight = flights.length
    ? [...flights].sort((a, b) => a.price - b.price)[0]
    : null;
  const cheapestHotel = hotels.length
    ? [...hotels].sort((a, b) => a.totalPrice - b.totalPrice)[0]
    : null;

  const total = (cheapestFlight?.price ?? 0) + (cheapestHotel?.totalPrice ?? 0);
  if (!cheapestFlight && !cheapestHotel) return null;

  const overBudget = budget !== undefined && total > budget;
  const spare      = budget !== undefined ? Math.abs(budget - total) : 0;

  return (
    <div className={`relative rounded-2xl border p-5 fade-in ${
      overBudget
        ? 'border-warning/30 bg-warning/5 shadow-glow-amber'
        : 'border-success/30 bg-success/5 shadow-glow-green'
    }`}>
      {/* Badge */}
      <span className="absolute top-4 right-4 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/8 border border-white/10 text-text-muted">
        Best combo
      </span>

      <h3 className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-3">
        Trip total estimate
      </h3>

      <div className="space-y-1.5 mb-3">
        {cheapestFlight && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted flex items-center gap-1.5">
              ✈️ <span>{cheapestFlight.airline}</span>
            </span>
            <span className="text-text-primary font-medium">
              ₹{cheapestFlight.price.toLocaleString('en-IN')}
            </span>
          </div>
        )}
        {cheapestHotel && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted flex items-center gap-1.5">
              🏨 <span className="truncate max-w-[180px]">{cheapestHotel.name}</span>
            </span>
            <span className="text-text-primary font-medium">
              ₹{cheapestHotel.totalPrice.toLocaleString('en-IN')}
            </span>
          </div>
        )}
      </div>

      <div className="border-t border-white/8 pt-3 flex items-center justify-between">
        <span className="font-semibold text-text-primary">Total</span>
        <span className={`text-2xl font-bold ${overBudget ? 'text-warning' : 'text-success'}`}>
          ₹{total.toLocaleString('en-IN')}
        </span>
      </div>

      {budget !== undefined && (
        <p className={`text-sm mt-2 font-medium ${overBudget ? 'text-warning' : 'text-success'}`}>
          {overBudget
            ? `⚠️ ₹${spare.toLocaleString('en-IN')} over budget`
            : `✅ Within budget — ₹${spare.toLocaleString('en-IN')} to spare`}
        </p>
      )}
    </div>
  );
}
