import { DeepLinks } from './types';

function pad2(n: number): string { return String(n).padStart(2, '0'); }

export function buildFlightLinks(params: { origin: string; destination: string; date: string; adults: number }): DeepLinks {
  const { origin, destination, date, adults } = params;
  const d = new Date(date);
  const dd = pad2(d.getUTCDate());
  const mm = pad2(d.getUTCMonth() + 1);
  const yy = String(d.getUTCFullYear()).slice(2);
  const yyyy = String(d.getUTCFullYear());
  return {
    makemytrip: `https://www.makemytrip.com/flights/international/listing.html?itinerary=${origin}-${destination}-${dd}${mm}${yyyy}&tripType=O&paxType=A-${adults}_C-0_I-0`,
    goibibo: `https://www.goibibo.com/flights/search?source=${origin}&destination=${destination}&dateofdeparture=${yyyy}${mm}${dd}&adults=${adults}&children=0&infants=0`,
    cleartrip: `https://www.cleartrip.com/flights/results?from=${origin}&to=${destination}&depart_date=${dd}/${mm}/${yyyy}&adults=${adults}`,
    skyscanner: `https://www.skyscanner.co.in/transport/flights/${origin}/${destination}/${yy}${mm}${dd}/`,
    googleFlights: `https://www.google.com/travel/flights?q=flights+from+${encodeURIComponent(origin)}+to+${encodeURIComponent(destination)}+on+${date}`,
  };
}

export function buildHotelLinks(params: { city: string; checkin: string; checkout: string; adults: number }): DeepLinks {
  const { city, checkin, checkout, adults } = params;
  const ci = new Date(checkin);
  const co = new Date(checkout);
  const fmtMMDDYYYY = (d: Date) => `${pad2(d.getUTCMonth()+1)}${pad2(d.getUTCDate())}${d.getUTCFullYear()}`;
  const fmtISO = (d: Date) => `${d.getUTCFullYear()}-${pad2(d.getUTCMonth()+1)}-${pad2(d.getUTCDate())}`;
  return {
    makemytrip: `https://www.makemytrip.com/hotels/${encodeURIComponent(city)}-hotels.html?checkin=${fmtMMDDYYYY(ci)}&checkout=${fmtMMDDYYYY(co)}&roomCount=1&adultsCount=${adults}`,
    bookingCom: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(city)}&checkin=${fmtISO(ci)}&checkout=${fmtISO(co)}&group_adults=${adults}`,
    agoda: `https://www.agoda.com/search?city=${encodeURIComponent(city)}&checkIn=${fmtISO(ci)}&checkOut=${fmtISO(co)}&adults=${adults}`,
  };
}
