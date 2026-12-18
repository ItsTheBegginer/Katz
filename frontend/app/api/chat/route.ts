import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!apiBase) {
    // Dev mode fallback
    const mode = body.mode;
    if (mode === 'parse') {
      return NextResponse.json({ parsed: {} });
    }
    return NextResponse.json({
      verdict: 'Katz is warming up — Bedrock not connected locally. Sample verdict: SpiceJet at ₹3,900 is cheapest with 1 stop. Air India at ₹5,800 is direct with free cancellation.',
      proscons: [
        'SpiceJet: cheapest at ₹3,900, 1 stop, non-refundable',
        'Air India: direct, free cancellation, taxes included at ₹5,800',
      ],
    });
  }
  try {
    const res = await fetch(`${apiBase}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e: unknown) {
    return NextResponse.json({ verdict: 'AI unavailable — please try again later.', proscons: [], error: String(e) });
  }
}
