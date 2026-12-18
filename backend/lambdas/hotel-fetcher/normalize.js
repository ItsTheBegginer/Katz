'use strict';
const { hotelLinks } = require('../link-builder/platforms');

function normalizeHotel(hotel, rate, searchParams) {
  const { city, checkin, checkout, adults } = searchParams;
  const links = hotelLinks({ city, checkin, checkout, adults });
  const nights = Math.max(1, Math.round((new Date(checkout) - new Date(checkin)) / 86400000));
  const totalPrice = rate?.price?.total || rate?.totalPrice || rate?.price || 0;
  const pricePerNight = Math.round(parseFloat(totalPrice) / nights) || 0;
  return {
    id: hotel.id || hotel.hotelId || `ht-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type: 'hotel',
    name: hotel.name || 'Unknown Hotel',
    location: hotel.address?.city || hotel.city || city,
    checkIn: checkin,
    checkOut: checkout,
    pricePerNight,
    totalPrice: Math.round(parseFloat(totalPrice) || 0),
    currency: 'INR',
    taxesIncluded: rate?.price?.taxesIncluded ?? false,
    cancellation: rate?.cancellation?.type === 'FREE' ? 'Free cancellation' : 'Non-refundable',
    stars: hotel.stars || hotel.starRating || 3,
    rating: hotel.rating?.score || hotel.rating || null,
    platform: 'liteapi-sandbox',
    deepLinks: links,
    source: 'api',
    fetchedAt: new Date().toISOString()
  };
}

module.exports = { normalizeHotel };
