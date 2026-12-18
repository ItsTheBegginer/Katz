export interface DeepLinks {
  makemytrip: string;
  goibibo?: string;
  cleartrip?: string;
  skyscanner?: string;
  googleFlights?: string;
  bookingCom?: string;
  agoda?: string;
}

export interface FlightOffer {
  id: string;
  type: 'flight';
  airline: string;
  origin: string;
  destination: string;
  departDate: string;
  returnDate: string | null;
  price: number;
  currency: 'INR';
  taxesIncluded: boolean;
  stops: number;
  duration: string;
  cancellation: string;
  platform: string;
  deepLinks: DeepLinks;
  source: 'api' | 'sample';
  fetchedAt: string;
}

export interface HotelOffer {
  id: string;
  type: 'hotel';
  name: string;
  location: string;
  checkIn: string;
  checkOut: string;
  pricePerNight: number;
  totalPrice: number;
  currency: 'INR';
  taxesIncluded: boolean;
  cancellation: string;
  stars: number;
  rating: number | null;
  platform: string;
  deepLinks: DeepLinks;
  source: 'api' | 'sample';
  fetchedAt: string;
}

export interface SearchParams {
  origin: string;
  destination: string;
  date: string;
  checkin: string;
  checkout: string;
  adults: number;
  budget?: number;
  city?: string;
}

export interface BuddyResponse {
  verdict: string;
  proscons: string[];
  raw?: string;
  error?: string;
}

export interface SearchResponse {
  flights: FlightOffer[];
  hotels: HotelOffer[];
  fetchedAt: string;
  cacheKey: string;
  fromCache?: boolean;
}
