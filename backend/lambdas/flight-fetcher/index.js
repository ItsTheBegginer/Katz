'use strict';
const { getCached, setCached, makeCacheKey } = require('./cache');
const { getSampleFlights } = require('./fallback');
const { flightLinks } = require('./platforms');

const LITEAPI_BASE = 'https://api.liteapi.travel/v3.0';

function parseISODuration(d) {
  if (!d) return 'N/A';
  if (typeof d === 'object' && d.minutes) {
    const h = Math.floor(d.minutes / 60);
    const m = d.minutes % 60;
    return `${h}h ${m}m`;
  }
  if (typeof d === 'string' && d.startsWith('PT')) {
    const h = d.match(/(\d+)H/)?.[1];
    const m = d.match(/(\d+)M/)?.[1];
    return h ? `${h}h ${m || 0}m` : `${m}m`;
  }
  return String(d);
}

function normalizeJourney(journey, offer, searchParams) {
  const { origin, destination, date, adults } = searchParams;
  const links = flightLinks({ origin, destination, date, adults });

  const seg = journey.segments?.[0] || {};
  const airline = seg.carrier?.marketingName || seg.carrier?.operatingName || 'Unknown';
  const stops = seg.stopCount ?? 0;
  const duration = parseISODuration(journey.totalDuration || seg.duration);
  const price = Math.round(offer.pricing?.display?.total || 0);
  const terms = offer.terms || [];
  const refundable = Array.isArray(terms)
    ? terms.some(t => t?.refundable === true)
    : false;

  return {
    id: offer.offerId || `fl-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type: 'flight',
    airline,
    origin,
    destination,
    departDate: date,
    returnDate: null,
    price,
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

async function fetchFlights(params) {
  const { origin, destination, date, adults = 1 } = params;
  const apiKey = process.env.LITE_API_KEY;
  if (!apiKey) throw new Error('LITE_API_KEY not set');

  const res = await fetch(`${LITEAPI_BASE}/flights/rates`, {
    method: 'POST',
    headers: { 'X-API-Key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      legs: [{ origin, destination, date }],
      adults: parseInt(adults),
      currency: 'INR',
      country: 'IN'
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LiteAPI flights error ${res.status}: ${text}`);
  }

  const data = await res.json();
  const topLevel = data.data?.[0];
  if (!topLevel) throw new Error('No flight data returned');

  const journeys = topLevel.journeys || [];
  const results = [];

  for (const journey of journeys.slice(0, 8)) {
    const offer = journey.offers?.[0] || journey.cheapestOffer;
    if (!offer) continue;
    const normalized = normalizeJourney(journey, offer, params);
    if (normalized.price > 0) results.push(normalized);
  }

  return results;
}

exports.handler = async (event) => {
  const body = typeof event.body === 'string' ? JSON.parse(event.body) : (event.body || event);
  const params = {
    origin: body.origin,
    destination: body.destination,
    date: body.date || body.checkIn || body.checkin,
    adults: body.adults || 1
  };

  const cacheKey = makeCacheKey({ type: 'flights', ...params });
  const cached = await getCached(cacheKey);
  if (cached) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ flights: cached, cacheKey, source: 'cache' })
    };
  }

  let flights;
  try {
    flights = await fetchFlights(params);
    if (!flights.length) throw new Error('empty response');
  } catch (e) {
    console.error('flight-fetcher error:', e.message);
    flights = getSampleFlights(params);
  }

  await setCached(cacheKey, flights);
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ flights, cacheKey, source: flights[0]?.source || 'api' })
  };
};
