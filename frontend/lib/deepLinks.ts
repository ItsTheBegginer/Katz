import { DeepLinks } from './types';

function pad2(n: number): string { return String(n).padStart(2, '0'); }

export function buildFlightLinks(params: { origin: string; destination: string; date: string; adults: number }): DeepLinks {
  const { origin, destination, date, adults } = params;
  const d = new Date(date);
  const dd = pad2(d.getUTCDate());
  const mm = pad2(d.getUTCMonth() + 1);
  const yy = String(d.getUTCFullYear()).slice(2);
  const yyyy = String(d.getUTCFullYear());

  // MakeMyTrip domestic flights use a different URL pattern
  const mmtDate = `${dd}${mm}${yyyy}`;

  return {
    makemytrip: `https://www.makemytrip.com/flights/domestic/listing.html?itinerary=${origin}-${destination}-${mmtDate}&tripType=O&paxType=A-${adults}_C-0_I-0&intFlightCabinClass=E&travelType=D`,
    goibibo: `https://www.goibibo.com/flights/search?source=${origin}&destination=${destination}&dateofdeparture=${yyyy}${mm}${dd}&adults=${adults}&children=0&infants=0&class=E&source_name=&destination_name=`,
    cleartrip: `https://www.cleartrip.com/flights/results?adults=${adults}&childs=0&infants=0&type=O&class=Economy&depart_date=${dd}/${mm}/${yyyy}&from=${origin}&to=${destination}`,
    skyscanner: `https://www.skyscanner.co.in/transport/flights/${origin.toLowerCase()}/${destination.toLowerCase()}/${yy}${mm}${dd}/`,
    googleFlights: `https://www.google.com/travel/flights?q=Flights+from+${origin}+to+${destination}+on+${yyyy}-${mm}-${dd}&curr=INR`,
  };
}

export function buildHotelLinks(params: { city: string; checkin: string; checkout: string; adults: number }): DeepLinks {
  const { city, checkin, checkout, adults } = params;
  const ci = new Date(checkin);
  const co = new Date(checkout);
  const fmtMMDDYYYY = (d: Date) => `${pad2(d.getUTCMonth()+1)}${pad2(d.getUTCDate())}${d.getUTCFullYear()}`;
  const fmtISO = (d: Date) => `${d.getUTCFullYear()}-${pad2(d.getUTCMonth()+1)}-${pad2(d.getUTCDate())}`;
  const cityEnc = encodeURIComponent(city.toLowerCase());
  return {
    makemytrip: `https://www.makemytrip.com/hotels/${cityEnc}-hotels.html?checkin=${fmtMMDDYYYY(ci)}&checkout=${fmtMMDDYYYY(co)}&roomCount=1&adultsCount=${adults}&childCount=0`,
    bookingCom: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(city)}&checkin=${fmtISO(ci)}&checkout=${fmtISO(co)}&group_adults=${adults}&no_rooms=1&group_children=0`,
    agoda: `https://www.agoda.com/search?city=${encodeURIComponent(city)}&checkIn=${fmtISO(ci)}&checkOut=${fmtISO(co)}&adults=${adults}&rooms=1`,
  };
}
