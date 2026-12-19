'use strict';
const { LambdaClient, InvokeCommand } = require('@aws-sdk/client-lambda');
const { getCached, setCached, makeCacheKey } = require('./cache');

const lambdaClient = new LambdaClient({ region: 'ap-south-1' });

// IATA airport code → city name for LiteAPI hotel search
const IATA_TO_CITY = {
  DEL: 'Delhi', BOM: 'Mumbai', BLR: 'Bangalore', MAA: 'Chennai',
  CCU: 'Kolkata', HYD: 'Hyderabad', GOI: 'Goa', GOA: 'Goa',
  PNQ: 'Pune', AMD: 'Ahmedabad', COK: 'Kochi', JAI: 'Jaipur',
  LKO: 'Lucknow', IXC: 'Chandigarh', GAU: 'Guwahati', IXB: 'Bagdogra',
  SXR: 'Srinagar', IXJ: 'Jammu', ATQ: 'Amritsar', VNS: 'Varanasi',
  PAT: 'Patna', BBI: 'Bhubaneswar', IDR: 'Indore', NAG: 'Nagpur',
  VTZ: 'Visakhapatnam', TRV: 'Thiruvananthapuram', IXE: 'Mangalore',
  HBX: 'Hubli', IXZ: 'Port Blair', DXB: 'Dubai', SIN: 'Singapore',
  BKK: 'Bangkok', KUL: 'Kuala Lumpur', LHR: 'London', JFK: 'New York'
};

async function invokeFunction(funcName, payload) {
  const res = await lambdaClient.send(new InvokeCommand({
    FunctionName: funcName,
    InvocationType: 'RequestResponse',
    Payload: Buffer.from(JSON.stringify({ body: JSON.stringify(payload) }))
  }));
  const decoded = JSON.parse(Buffer.from(res.Payload).toString());
  return JSON.parse(decoded.body || '{}');
}

exports.handler = async (event) => {
  const body = typeof event.body === 'string' ? JSON.parse(event.body) : (event.body || event);
  const { origin, destination, date, checkIn, checkin, checkout, checkOut, adults = 1, city } = body;
  const resolvedDate = date || checkIn || checkin;
  const resolvedCheckout = checkout || checkOut;
  const flightParams = { origin, destination, date: resolvedDate, adults };
  const hotelCity = IATA_TO_CITY[destination?.toUpperCase()] || city || destination;
  const hotelParams = { city: hotelCity, checkin: resolvedDate, checkout: resolvedCheckout, adults };
  const cacheKey = makeCacheKey({ type: 'search', flightParams, hotelParams });
  const cached = await getCached(cacheKey);
  if (cached) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ ...cached, cacheKey, fromCache: true })
    };
  }
  const flightFn = process.env.FLIGHT_FETCHER_FN || 'KatzFlightFetcher';
  const hotelFn = process.env.HOTEL_FETCHER_FN || 'KatzHotelFetcher';
  const [flightResult, hotelResult] = await Promise.all([
    invokeFunction(flightFn, flightParams).catch(e => ({ flights: [], error: e.message })),
    invokeFunction(hotelFn, hotelParams).catch(e => ({ hotels: [], error: e.message }))
  ]);
  const result = {
    flights: flightResult.flights || [],
    hotels: hotelResult.hotels || [],
    fetchedAt: new Date().toISOString(),
    cacheKey
  };
  await setCached(cacheKey, result);
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify(result)
  };
};
