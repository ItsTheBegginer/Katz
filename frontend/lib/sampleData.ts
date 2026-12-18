import { FlightOffer, HotelOffer } from './types';
import { buildFlightLinks, buildHotelLinks } from './deepLinks';

const FETCH_TIME = new Date().toISOString();

export const sampleFlights: FlightOffer[] = [
  { id: 'sample-fl-1', type: 'flight', airline: 'IndiGo', origin: 'DEL', destination: 'GOA',
    departDate: '2026-12-24', returnDate: null, price: 4200, currency: 'INR',
    taxesIncluded: false, stops: 0, duration: '2h 30m', cancellation: 'Non-refundable',
    platform: 'liteapi-sandbox', deepLinks: buildFlightLinks({ origin: 'DEL', destination: 'GOA', date: '2026-12-24', adults: 1 }), source: 'sample', fetchedAt: FETCH_TIME },
  { id: 'sample-fl-2', type: 'flight', airline: 'Air India', origin: 'DEL', destination: 'GOA',
    departDate: '2026-12-24', returnDate: null, price: 5800, currency: 'INR',
    taxesIncluded: true, stops: 0, duration: '2h 20m', cancellation: 'Free cancellation',
    platform: 'liteapi-sandbox', deepLinks: buildFlightLinks({ origin: 'DEL', destination: 'GOA', date: '2026-12-24', adults: 1 }), source: 'sample', fetchedAt: FETCH_TIME },
  { id: 'sample-fl-3', type: 'flight', airline: 'SpiceJet', origin: 'DEL', destination: 'GOA',
    departDate: '2026-12-24', returnDate: null, price: 3900, currency: 'INR',
    taxesIncluded: false, stops: 1, duration: '4h 10m', cancellation: 'Non-refundable',
    platform: 'liteapi-sandbox', deepLinks: buildFlightLinks({ origin: 'DEL', destination: 'GOA', date: '2026-12-24', adults: 1 }), source: 'sample', fetchedAt: FETCH_TIME },
  { id: 'sample-fl-4', type: 'flight', airline: 'Vistara', origin: 'DEL', destination: 'GOA',
    departDate: '2026-12-24', returnDate: null, price: 6500, currency: 'INR',
    taxesIncluded: true, stops: 0, duration: '2h 25m', cancellation: 'Free cancellation',
    platform: 'liteapi-sandbox', deepLinks: buildFlightLinks({ origin: 'DEL', destination: 'GOA', date: '2026-12-24', adults: 1 }), source: 'sample', fetchedAt: FETCH_TIME },
];

export const sampleHotels: HotelOffer[] = [
  { id: 'sample-ht-1', type: 'hotel', name: 'Anjuna Beach Hostel', location: 'Goa',
    checkIn: '2026-12-24', checkOut: '2026-12-26', pricePerNight: 900, totalPrice: 1800,
    currency: 'INR', taxesIncluded: false, cancellation: 'Free cancellation', stars: 2, rating: 7.8,
    platform: 'liteapi-sandbox', deepLinks: buildHotelLinks({ city: 'Goa', checkin: '2026-12-24', checkout: '2026-12-26', adults: 1 }), source: 'sample', fetchedAt: FETCH_TIME },
  { id: 'sample-ht-2', type: 'hotel', name: 'Calangute Comfort Inn', location: 'Goa',
    checkIn: '2026-12-24', checkOut: '2026-12-26', pricePerNight: 1800, totalPrice: 3600,
    currency: 'INR', taxesIncluded: false, cancellation: 'Non-refundable', stars: 3, rating: 8.1,
    platform: 'liteapi-sandbox', deepLinks: buildHotelLinks({ city: 'Goa', checkin: '2026-12-24', checkout: '2026-12-26', adults: 1 }), source: 'sample', fetchedAt: FETCH_TIME },
  { id: 'sample-ht-3', type: 'hotel', name: 'Panjim Palace Hotel', location: 'Goa',
    checkIn: '2026-12-24', checkOut: '2026-12-26', pricePerNight: 3200, totalPrice: 6400,
    currency: 'INR', taxesIncluded: true, cancellation: 'Free cancellation', stars: 4, rating: 8.5,
    platform: 'liteapi-sandbox', deepLinks: buildHotelLinks({ city: 'Goa', checkin: '2026-12-24', checkout: '2026-12-26', adults: 1 }), source: 'sample', fetchedAt: FETCH_TIME },
  { id: 'sample-ht-4', type: 'hotel', name: 'Vagator Beach Resort', location: 'Goa',
    checkIn: '2026-12-24', checkOut: '2026-12-26', pricePerNight: 5500, totalPrice: 11000,
    currency: 'INR', taxesIncluded: true, cancellation: 'Free cancellation', stars: 5, rating: 9.0,
    platform: 'liteapi-sandbox', deepLinks: buildHotelLinks({ city: 'Goa', checkin: '2026-12-24', checkout: '2026-12-26', adults: 1 }), source: 'sample', fetchedAt: FETCH_TIME },
];
