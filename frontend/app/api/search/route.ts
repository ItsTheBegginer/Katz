import { NextRequest, NextResponse } from 'next/server';
import { sampleFlights, sampleHotels } from '@/lib/sampleData';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!apiBase) {
    // Dev mode: return sample data
    return NextResponse.json({
      flights: sampleFlights,
      hotels: sampleHotels,
      fetchedAt: new Date().toISOString(),
      cacheKey: 'dev-sample',
    });
  }
  try {
    const res = await fetch(`${apiBase}/api/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e: unknown) {
    return NextResponse.json({ flights: sampleFlights, hotels: sampleHotels, fetchedAt: new Date().toISOString(), cacheKey: 'fallback', error: String(e) });
  }
}
