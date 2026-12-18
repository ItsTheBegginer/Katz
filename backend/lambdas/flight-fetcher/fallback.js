'use strict';
const { flightLinks } = require('../link-builder/platforms');

function getSampleFlights({ origin = 'DEL', destination = 'GOA', date = '2024-12-24', adults = 1 } = {}) {
  const fetchedAt = new Date().toISOString();
  const links = flightLinks({ origin, destination, date, adults });
  return [
    { id: 'sample-fl-1', type: 'flight', airline: 'IndiGo', origin, destination,
      departDate: date, returnDate: null, price: 4200, currency: 'INR',
      taxesIncluded: false, stops: 0, duration: '2h 30m', cancellation: 'Non-refundable',
      platform: 'liteapi-sandbox', deepLinks: links, source: 'sample', fetchedAt },
    { id: 'sample-fl-2', type: 'flight', airline: 'Air India', origin, destination,
      departDate: date, returnDate: null, price: 5800, currency: 'INR',
      taxesIncluded: true, stops: 0, duration: '2h 20m', cancellation: 'Free cancellation',
      platform: 'liteapi-sandbox', deepLinks: links, source: 'sample', fetchedAt },
    { id: 'sample-fl-3', type: 'flight', airline: 'SpiceJet', origin, destination,
      departDate: date, returnDate: null, price: 3900, currency: 'INR',
      taxesIncluded: false, stops: 1, duration: '4h 10m', cancellation: 'Non-refundable',
      platform: 'liteapi-sandbox', deepLinks: links, source: 'sample', fetchedAt },
    { id: 'sample-fl-4', type: 'flight', airline: 'Vistara', origin, destination,
      departDate: date, returnDate: null, price: 6500, currency: 'INR',
      taxesIncluded: true, stops: 0, duration: '2h 25m', cancellation: 'Free cancellation',
      platform: 'liteapi-sandbox', deepLinks: links, source: 'sample', fetchedAt }
  ];
}

module.exports = { getSampleFlights };
