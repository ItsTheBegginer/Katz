'use strict';
const { getCached, setCached, makeCacheKey } = require('../../shared/cache');
const { normalizeOffer } = require('./normalize');
const { getSampleFlights } = require('./fallback');

const LITEAPI_BASE = 'https://api.liteapi.travel/v3.0';

async function fetchFlights(params) {
  const { origin, destination, date, adults = 1 } = params;
  const apiKey = process.env.LITE_API_KEY;
  if (!apiKey) throw new Error('LITE_API_KEY not set');
  const body = {
    legs: [{ origin, destination, date }],
    adults: parseInt(adults),
    currency: 'INR',
    country: 'IN'
  };
  const res = await fetch(`${LITEAPI_BASE}/flights/rates`, {
    method: 'POST',
    headers: { 'X-API-Key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LiteAPI flights error ${res.status}: ${text}`);
  }
  const data = await res.json();
  const offers = data.data || data.offers || data.results || [];
  return offers.map(o => normalizeOffer(o, params));
}

exports.handler = async (event) => {
  const body = typeof event.body === 'string' ? JSON.parse(event.body) : (event.body || event);
  const params = {
    origin: body.origin,
    destination: body.destination,
    date: body.date,
    adults: body.adults || 1
  };
  const cacheKey = makeCacheKey({ type: 'flights', ...params });
  const cached = await getCached(cacheKey);
  if (cached) {
    return { statusCode: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ flights: cached, cacheKey, source: 'cache' }) };
  }
  let flights;
  try {
    flights = await fetchFlights(params);
    if (!flights.length) throw new Error('empty response');
  } catch (e) {
    console.error('flight-fetcher API error:', e.message);
    flights = getSampleFlights(params);
  }
  await setCached(cacheKey, flights);
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ flights, cacheKey, source: flights[0]?.source || 'api' })
  };
};
