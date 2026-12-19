'use strict';
const { getCached, setCached, makeCacheKey } = require('./cache');
const { normalizeHotel } = require('./normalize');
const { getSampleHotels } = require('./fallback');

const LITEAPI_BASE = 'https://api.liteapi.travel/v3.0';

async function fetchHotels(params) {
  const { city, checkin, checkout, adults = 1 } = params;
  const apiKey = process.env.LITE_API_KEY;
  if (!apiKey) throw new Error('LITE_API_KEY not set');
  // Step 1: get hotel IDs
  const listRes = await fetch(
    `${LITEAPI_BASE}/data/hotels?countryCode=IN&cityName=${encodeURIComponent(city)}&limit=10`,
    { headers: { 'X-API-Key': apiKey } }
  );
  if (!listRes.ok) throw new Error(`Hotel list error ${listRes.status}`);
  const listData = await listRes.json();
  const hotels = listData.data || listData.hotels || [];
  if (!hotels.length) throw new Error('No hotels found');
  const hotelIds = hotels.slice(0, 10).map(h => h.id || h.hotelId).filter(Boolean);
  // Step 2: get rates
  const ratesRes = await fetch(`${LITEAPI_BASE}/hotels/rates`, {
    method: 'POST',
    headers: { 'X-API-Key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      hotelIds,
      checkin,
      checkout,
      occupancies: [{ adults: parseInt(adults) }],
      currency: 'INR'
    })
  });
  if (!ratesRes.ok) throw new Error(`Hotel rates error ${ratesRes.status}`);
  const ratesData = await ratesRes.json();
  const ratedHotels = ratesData.data || ratesData.hotels || [];
  const hotelMap = Object.fromEntries(hotels.map(h => [h.id || h.hotelId, h]));
  return ratedHotels
    .filter(r => r.roomTypes?.length)
    .slice(0, 6)
    .map(r => normalizeHotel(hotelMap[r.hotelId] || r, r.roomTypes[0], params))
    .filter(h => h.totalPrice > 0);
}

exports.handler = async (event) => {
  const body = typeof event.body === 'string' ? JSON.parse(event.body) : (event.body || event);
  const params = {
    city: body.city || body.destination || 'Goa',
    checkin: body.checkin,
    checkout: body.checkout,
    adults: body.adults || 1
  };
  const cacheKey = makeCacheKey({ type: 'hotels', ...params });
  const cached = await getCached(cacheKey);
  if (cached) {
    return { statusCode: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ hotels: cached, cacheKey, source: 'cache' }) };
  }
  let hotels;
  try {
    hotels = await fetchHotels(params);
    if (!hotels.length) throw new Error('empty response');
  } catch (e) {
    console.error('hotel-fetcher API error:', e.message);
    hotels = getSampleHotels(params);
  }
  await setCached(cacheKey, hotels);
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ hotels, cacheKey, source: hotels[0]?.source || 'api' })
  };
};
