'use strict';
const { hotelLinks } = require('./platforms');

function normalizeHotel(hotel, roomType, searchParams) {
  const { city, checkin, checkout, adults } = searchParams;
  const links = hotelLinks({ city, checkin, checkout, adults });

  const nights = Math.max(1, Math.round((new Date(checkout) - new Date(checkin)) / 86400000));

  // LiteAPI roomType shape: { offerRetailRate: { amount, currency }, cancellationPolicies, name, ... }
  const totalPrice = roomType?.offerRetailRate?.amount
    || roomType?.suggestedSellingPrice?.amount
    || roomType?.retailRate?.total?.[0]?.amount
    || 0;

  const pricePerNight = totalPrice > 0 ? Math.round(totalPrice / nights) : 0;

  const cancellationPolicies = roomType?.cancellationPolicies || [];
  const hasFreeCancellation = cancellationPolicies.some(p =>
    p?.refundableTag === 'RFN' || p?.type === 'FREE' || p?.refundable === true
  ) || roomType?.refundableTag === 'RFN';

  return {
    id: hotel.hotelId || hotel.id || `ht-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type: 'hotel',
    name: hotel.name || roomType?.name || 'Hotel',
    location: hotel.city || hotel.address || city,
    checkIn: checkin,
    checkOut: checkout,
    pricePerNight,
    totalPrice: Math.round(totalPrice),
    currency: 'INR',
    taxesIncluded: true,
    cancellation: hasFreeCancellation ? 'Free cancellation' : 'Non-refundable',
    stars: hotel.stars || hotel.starRating || 3,
    rating: hotel.rating || null,
    platform: 'liteapi-sandbox',
    deepLinks: links,
    source: 'api',
    fetchedAt: new Date().toISOString()
  };
}

module.exports = { normalizeHotel };
