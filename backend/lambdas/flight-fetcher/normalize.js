'use strict';
const { flightLinks } = require('./platforms');

function normalizeOffer(offer, searchParams) {
  const { origin, destination, date, adults } = searchParams;
  const links = flightLinks({ origin, destination, date, adults });

  // LiteAPI flight offer shape:
  // offer.price.total, offer.segments[0].legs[0].marketingCarrier.name
  // offer.totalDuration, offer.segments[0].legs length = stops
  const price = offer.price?.total
    || offer.price?.base
    || offer.offerRetailRate?.amount
    || offer.totalPrice
    || 0;

  const seg = offer.segments?.[0] || offer.itineraries?.[0];
  const legs = seg?.legs || seg?.segments || [];
  const stops = Math.max(0, legs.length - 1);

  // airline name from first leg
  const airline = legs[0]?.marketingCarrier?.name
    || legs[0]?.carrier?.name
    || offer.validatingAirlineCodes?.[0]
    || offer.airline?.name
    || offer.airline
    || 'Unknown';

  // duration: convert ISO8601 PT2H30M or minutes integer
  const rawDuration = offer.totalDuration || offer.duration || seg?.duration || 'N/A';
  let duration = rawDuration;
  if (typeof rawDuration === 'string' && rawDuration.startsWith('PT')) {
    const h = rawDuration.match(/(\d+)H/)?.[1];
    const m = rawDuration.match(/(\d+)M/)?.[1];
    duration = h ? `${h}h ${m || 0}m` : `${m}m`;
  } else if (typeof rawDuration === 'number') {
    duration = `${Math.floor(rawDuration / 60)}h ${rawDuration % 60}m`;
  }

  const terms = offer.terms || offer.fareConditions || [];
  const refundable = Array.isArray(terms)
    ? terms.some(t => t?.changeable === true || t?.refundable === true)
    : false;

  return {
    id: offer.offerId || offer.id || `fl-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type: 'flight',
    airline,
    origin,
    destination,
    departDate: date,
    returnDate: null,
    price: Math.round(parseFloat(price) || 0),
    currency: 'INR',
    taxesIncluded: true,
    stops,
    duration,
    cancellation: refundable ? 'Free cancellation' : 'Non-refundable',
    platform: 'liteapi-sandbox',
    deepLinks: links,
    source: 'api',
    fetchedAt: new Date().toISOString()
  };
}

module.exports = { normalizeOffer };
