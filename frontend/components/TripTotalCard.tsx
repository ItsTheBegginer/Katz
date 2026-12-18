'use client';
import { FlightOffer, HotelOffer } from '@/lib/types';

interface TripTotalCardProps {
  flights: FlightOffer[];
  hotels: HotelOffer[];
  budget?: number;
}

export function TripTotalCard({ flights, hotels, budget }: TripTotalCardProps) {
  const cheapestFlight = flights.length ? [...flights].sort((a, b) => a.price - b.price)[0] : null;
  const cheapestHotel = hotels.length ? [...hotels].sort((a, b) => a.totalPrice - b.totalPrice)[0] : null;
  const total = (cheapestFlight?.price ?? 0) + (cheapestHotel?.totalPrice ?? 0);
  if (!cheapestFlight && !cheapestHotel) return null;
  const overBudget = budget && total > budget;
  return (
    <div className={`rounded-xl border p-4 ${overBudget ? 'border-amber-500/40 bg-amber-500/10' : 'border-green-500/40 bg-green-500/10'}`}>
      <h3 className="text-sm font-medium text-text-muted mb-2">Best value trip total</h3>
      {cheapestFlight && (
        <div className="flex justify-between text-sm mb-1">
          <span className="text-text-muted">{cheapestFlight.airline} flight</span>
          <span className="text-text-primary">₹{cheapestFlight.price.toLocaleString('en-IN')}</span>
        </div>
      )}
      {cheapestHotel && (
        <div className="flex justify-between text-sm mb-1">
          <span className="text-text-muted">{cheapestHotel.name}</span>
          <span className="text-text-primary">₹{cheapestHotel.totalPrice.toLocaleString('en-IN')}</span>
        </div>
      )}
      <div className="border-t border-white/10 mt-2 pt-2 flex justify-between">
        <span className="font-medium text-text-primary">Total</span>
        <span className={`font-bold text-lg ${overBudget ? 'text-amber-400' : 'text-green-400'}`}>
          ₹{total.toLocaleString('en-IN')}
        </span>
      </div>
      {budget && (
        <p className={`text-xs mt-1 ${overBudget ? 'text-amber-400' : 'text-green-400'}`}>
          {overBudget ? `₹${(total - budget).toLocaleString('en-IN')} over budget` : `₹${(budget - total).toLocaleString('en-IN')} under budget`}
        </p>
      )}
    </div>
  );
}
