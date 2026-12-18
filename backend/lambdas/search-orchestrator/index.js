'use strict';
const { LambdaClient, InvokeCommand } = require('@aws-sdk/client-lambda');
const { getCached, setCached, makeCacheKey } = require('../../shared/cache');

const lambdaClient = new LambdaClient({ region: process.env.AWS_REGION || 'ap-south-1' });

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
  const { origin, destination, date, checkin, checkout, adults = 1, city } = body;
  const flightParams = { origin, destination, date: date || checkin, adults };
  const hotelParams = { city: city || destination, checkin: checkin || date, checkout, adults };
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
