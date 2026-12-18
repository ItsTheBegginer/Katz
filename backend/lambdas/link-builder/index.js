'use strict';
const { flightLinks, hotelLinks } = require('./platforms');

exports.handler = async (event) => {
  const params = event.queryStringParameters || (event.body ? JSON.parse(event.body) : {});
  const type = params.type || 'flight';
  let links;
  if (type === 'hotel') {
    links = hotelLinks({
      city: params.city || params.destination || '',
      checkin: params.checkin || params.date || '',
      checkout: params.checkout || '',
      adults: parseInt(params.adults) || 1
    });
  } else {
    links = flightLinks({
      origin: params.origin || '',
      destination: params.destination || '',
      date: params.date || '',
      adults: parseInt(params.adults) || 1
    });
  }
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify(links)
  };
};
