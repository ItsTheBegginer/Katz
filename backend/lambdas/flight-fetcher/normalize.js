'use strict';
const { flightLinks } = require('../link-builder/platforms');

function normalizeOffer(offer, searchParams) {
  const { origin, destination, date, adults } = searchParams;
  const links = flightLinks({ origin, destination, date, adults });
  const price = offer.price?.total || offer.price?.base || offer.totalPrice || 0;
  return {
    id: offer.id || offer.offerId || `fl-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type: 'flight',
    airline: offer.airline?.name || offer.validatingAirlineCodes?.[0] || offer.carrier || 'Unknown',
    origin: origin,
    destination: destination,
    departDate: date,
    returnDate: null,
    price: Math.round(parseFloat(price) || 0),
    currency: 'INR',
    taxesIncluded: offer.price?.taxesIncluded ?? false,
    stops: offer.stops ?? (offer.itineraries?.[0]?.segments?.length - 1) ?? 0,
    duration: offer.duration || offer.itineraries?.[0]?.duration || 'N/A',
    cancellation: offer.cancellation || offer.refundable ? 'Free cancellation' : 'Non-refundable',
    platform: 'liteapi-sandbox',
    deepLinks: links,
    source: 'api',
    fetchedAt: new Date().toISOString()
  };
}

module.exports = { normalizeOffer };
