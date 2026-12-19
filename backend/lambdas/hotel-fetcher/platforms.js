'use strict';

function pad2(n) { return String(n).padStart(2, '0'); }

function flightLinks({ origin, destination, date, adults = 1 }) {
  const d = new Date(date);
  const dd = pad2(d.getUTCDate());
  const mm = pad2(d.getUTCMonth() + 1);
  const yy = String(d.getUTCFullYear()).slice(2);
  const yyyy = d.getUTCFullYear();
  const yyyymmdd = `${yyyy}${mm}${dd}`;
  const ddmmyyyy = `${dd}${mm}${yyyy}`;
  const slashDate = `${dd}/${mm}/${yyyy}`;
  const yymmdd = `${yy}${mm}${dd}`;
  const o = encodeURIComponent(origin);
  const dest = encodeURIComponent(destination);
  return {
    makemytrip: `https://www.makemytrip.com/flights/international/listing.html?itinerary=${origin}-${destination}-${ddmmyyyy}&tripType=O&paxType=A-${adults}_C-0_I-0`,
    goibibo: `https://www.goibibo.com/flights/search?source=${origin}&destination=${destination}&dateofdeparture=${yyyymmdd}&adults=${adults}&children=0&infants=0`,
    cleartrip: `https://www.cleartrip.com/flights/results?from=${origin}&to=${destination}&depart_date=${slashDate}&adults=${adults}`,
    skyscanner: `https://www.skyscanner.co.in/transport/flights/${origin}/${destination}/${yymmdd}/`,
    googleFlights: `https://www.google.com/travel/flights?q=flights+from+${o}+to+${dest}+on+${date}`
  };
}

function hotelLinks({ city, checkin, checkout, adults = 1 }) {
  const ci = new Date(checkin);
  const co = new Date(checkout);
  const fmtMMDDYYYY = (d) => `${pad2(d.getUTCMonth()+1)}${pad2(d.getUTCDate())}${d.getUTCFullYear()}`;
  const fmtISO = (d) => `${d.getUTCFullYear()}-${pad2(d.getUTCMonth()+1)}-${pad2(d.getUTCDate())}`;
  const cityEnc = encodeURIComponent(city);
  return {
    makemytrip: `https://www.makemytrip.com/hotels/${cityEnc}-hotels.html?checkin=${fmtMMDDYYYY(ci)}&checkout=${fmtMMDDYYYY(co)}&roomCount=1&adultsCount=${adults}`,
    bookingCom: `https://www.booking.com/searchresults.html?ss=${cityEnc}&checkin=${fmtISO(ci)}&checkout=${fmtISO(co)}&group_adults=${adults}`,
    agoda: `https://www.agoda.com/search?city=${cityEnc}&checkIn=${fmtISO(ci)}&checkOut=${fmtISO(co)}&adults=${adults}`
  };
}

module.exports = { flightLinks, hotelLinks };
