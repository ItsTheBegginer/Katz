'use strict';
const { hotelLinks } = require('../link-builder/platforms');

function getSampleHotels({ city = 'Goa', checkin = '2024-12-24', checkout = '2024-12-26', adults = 1 } = {}) {
  const fetchedAt = new Date().toISOString();
  const links = hotelLinks({ city, checkin, checkout, adults });
  const nights = Math.max(1, Math.round((new Date(checkout) - new Date(checkin)) / 86400000));
  return [
    { id: 'sample-ht-1', type: 'hotel', name: 'Anjuna Beach Hostel', location: `${city}, Goa`,
      checkIn: checkin, checkOut: checkout, pricePerNight: 900, totalPrice: 900 * nights,
      currency: 'INR', taxesIncluded: false, cancellation: 'Free cancellation',
      stars: 2, rating: 7.8, platform: 'liteapi-sandbox', deepLinks: links, source: 'sample', fetchedAt },
    { id: 'sample-ht-2', type: 'hotel', name: 'Calangute Comfort Inn', location: `${city}, Goa`,
      checkIn: checkin, checkOut: checkout, pricePerNight: 1800, totalPrice: 1800 * nights,
      currency: 'INR', taxesIncluded: false, cancellation: 'Non-refundable',
      stars: 3, rating: 8.1, platform: 'liteapi-sandbox', deepLinks: links, source: 'sample', fetchedAt },
    { id: 'sample-ht-3', type: 'hotel', name: 'Panjim Palace Hotel', location: `${city}, Goa`,
      checkIn: checkin, checkOut: checkout, pricePerNight: 3200, totalPrice: 3200 * nights,
      currency: 'INR', taxesIncluded: true, cancellation: 'Free cancellation',
      stars: 4, rating: 8.5, platform: 'liteapi-sandbox', deepLinks: links, source: 'sample', fetchedAt },
    { id: 'sample-ht-4', type: 'hotel', name: 'Vagator Beach Resort', location: `${city}, Goa`,
      checkIn: checkin, checkOut: checkout, pricePerNight: 5500, totalPrice: 5500 * nights,
      currency: 'INR', taxesIncluded: true, cancellation: 'Free cancellation',
      stars: 5, rating: 9.0, platform: 'liteapi-sandbox', deepLinks: links, source: 'sample', fetchedAt }
  ];
}

module.exports = { getSampleHotels };
