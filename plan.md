# Katz — Travel Buddy for Winter Trips
### Hackathon: WeMakeDevs × AWS Winter Hacks | Dec 17–20, 2026

---

## What it is

A travel buddy for students planning a Christmas or winter trip on a budget. You enter your trip (or describe it in plain English), and Katz shows you reference flight and hotel prices side by side, explains the trade-offs in plain language, and sends you straight to the platform to book.

**One-line pitch:** See your options, understand the trade-offs, go book — no ten tabs open.

---

## What we decided

| Question | Decision |
|---|---|
| Flight prices | LiteAPI (Nuitee) sandbox — `POST /v3.0/flights/rates`, key starts with `sand_` |
| Hotel prices | LiteAPI (Nuitee) sandbox — hotel rates API, same account and key |
| OTA prices (MakeMyTrip, Goibibo etc.) | Deep links only — pre-filled search URLs, no scraping |
| Why not Amadeus? | Self-service portal decommissioned July 2026, no free tier exists |
| Why not scrape OTAs? | Against their ToS; would break mid-demo |
| Price label | "Sandbox fare from LiteAPI. Final price on the platform may differ." |
| Fallback when API fails | Hardcoded sample data, visibly labeled "sample data — not live" |

LiteAPI covers both flights and hotels under one account and one `X-API-Key` header. Sandbox is on by default — no approval needed. Confirmed working for Indian routes (DEL→GOI tested Dec 17, 2026).

---

## User flow

1. **Search** — user fills the form (origin, destination, dates, guests, budget) or types a natural-language query ("cheap Goa trip for 2 over Christmas, max ₹15k").
2. **Fetch** — backend calls LiteAPI flights and LiteAPI hotels in parallel, caches results in DynamoDB for 5–10 minutes.
3. **Compare** — results dashboard shows flights and hotels side by side with price, source, and freshness.
4. **Decide** — AI buddy (Strands Agent on Bedrock) gives a short verdict with pros and cons, using only the fetched numbers.
5. **Redirect** — user clicks "Open on MakeMyTrip" (or any platform), a pre-filled deep link opens in a new tab. If the cached price is stale, a modal shows the old vs new price first.

---

## Screens

### 1. Search screen
- Form: origin city, destination city, check-in date, check-out date, guests, max budget (₹)
- "Describe your trip" box — AI parses it and fills the form
- Quick presets: **Christmas getaway** (Dec 24–26), **New Year's trip** (Dec 29–Jan 1), **Winter escape** (Jan 10–13)
- Winter theme: deep blue + frost white, subtle snowflake accents

### 2. Results dashboard
- **Flights tab**: rows from LiteAPI — airline, route, price, taxes-included flag, stops, duration, fetchedAt, source label
- **Hotels tab**: rows from LiteAPI — name, location, price/night, total price, cancellation, stars, fetchedAt, source label
- **Trip total card**: best-value flight + hotel combined, total vs budget
- Each row has:
  - Badges: `Cheapest`, `Best value`, `Free cancellation`
  - Source label: `liteapi-sandbox` / `sample`
  - Freshness: "checked 3 min ago"
  - Platform buttons: deep links to MakeMyTrip, Goibibo, Cleartrip, Skyscanner, Google Flights (flights) or Booking.com, MakeMyTrip, Agoda (hotels)
  - Disclaimer under every price: "Sandbox fare from LiteAPI. Final price on the platform may differ."
- Filters: price (low→high), rating, cancellation policy, stops
- Refresh button: clears DynamoDB cache entry and re-fetches

### 3. Buddy panel (right sidebar / bottom sheet on mobile)
- Short AI verdict: e.g. "The IndiGo option is ₹1,100 cheaper but has a 70-min layover. The Air India fare includes free cancellation."
- Pros/cons for top 2–3 options
- Chat box for follow-ups ("what if I go on the 25th?") — triggers a new search
- If a source failed: "Hotel data unavailable — showing sample prices."

### 4. Price-check modal
- Triggers only when cached price is older than TTL and user clicks a platform button
- Shows: "Price updated from ₹4,820 to ₹5,100 since we last checked. Continue to MakeMyTrip?"
- Buttons: Continue / Cancel

### 5. Stretch — price watch
- "Notify me if this drops below ₹X" — EventBridge scheduled rule + SNS email
- Cut this first if behind schedule

---

## Deep links — platform URL formats

### Flights
| Platform | URL pattern |
|---|---|
| MakeMyTrip | `https://www.makemytrip.com/flights/international/listing.html?itinerary={origin}-{destination}-{date}&tripType=O&paxType=A-{adults}_C-0_I-0` |
| Goibibo | `https://www.goibibo.com/flights/search?source={origin}&destination={destination}&dateofdeparture={date}&adults={adults}&children=0&infants=0` |
| Cleartrip | `https://www.cleartrip.com/flights/results?from={origin}&to={destination}&depart_date={date}&adults={adults}` |
| Skyscanner | `https://www.skyscanner.co.in/transport/flights/{origin}/{destination}/{date}/` |
| Google Flights | `https://www.google.com/travel/flights?q=flights+from+{origin}+to+{destination}+on+{date}` |

### Hotels
| Platform | URL pattern |
|---|---|
| MakeMyTrip | `https://www.makemytrip.com/hotels/{destination}-hotels.html?checkin={checkin}&checkout={checkout}&roomCount=1&adultsCount={adults}` |
| Booking.com | `https://www.booking.com/searchresults.html?ss={destination}&checkin={checkin}&checkout={checkout}&group_adults={adults}` |
| Agoda | `https://www.agoda.com/search?city={destination}&checkIn={checkin}&checkOut={checkout}&adults={adults}` |

All links open in a new tab. No scraping, no iframes.

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js 14 (App Router) + Tailwind CSS | Fast to build, Amplify-native, mobile-responsive |
| Hosting | AWS Amplify | Free tier, git-push deploy, HTTPS out of the box |
| API | AWS API Gateway + Lambda (Node.js 20) | Parallelism easy, SAM for local dev |
| Flight data | LiteAPI (Nuitee) sandbox — `POST /v3.0/flights/rates` | Free, no credit card, confirmed working |
| Hotel data | LiteAPI (Nuitee) sandbox — `POST /v3.0/hotels/rates` | Same account and key as flights |
| Deep links | URL construction (no API) | Reliable, no keys, no ToS issues |
| Cache | DynamoDB with TTL (5–10 min) | Free tier, keyed by search params |
| AI buddy | AWS Strands Agent + Bedrock (Claude 3 Haiku) | Works locally too if Bedrock access is delayed |
| Secrets | `.env.local` (dev) / AWS Secrets Manager (prod) | Never in repo |
| Optional alerts | EventBridge + SNS | Stretch goal only |

### Lambda functions
1. **flight-fetcher** — calls `POST /v3.0/flights/rates`, normalizes to schema, falls back to sample data
2. **hotel-fetcher** — calls LiteAPI hotel rates API, normalizes to schema, falls back to sample data
3. **link-builder** — constructs deep link URLs for all platforms given search params
4. **strands-agent** — Strands Agent with three tools: calls the other lambdas, returns verdict + pros/cons

### Normalized offer schema

```typescript
// Flight
{
  id: string
  type: "flight"
  airline: string
  origin: string           // IATA e.g. "DEL"
  destination: string      // IATA e.g. "GOI"
  departDate: string       // ISO date
  returnDate: string | null
  price: number            // INR
  currency: "INR"
  taxesIncluded: boolean
  stops: number
  duration: string         // e.g. "2h 30m"
  cancellation: string     // e.g. "Non-refundable"
  platform: "liteapi-sandbox"
  deepLinks: DeepLinks
  source: "api" | "sample"
  fetchedAt: string        // ISO timestamp
}

// Hotel
{
  id: string
  type: "hotel"
  name: string
  location: string
  checkIn: string
  checkOut: string
  pricePerNight: number
  totalPrice: number
  currency: "INR"
  taxesIncluded: boolean
  cancellation: string
  stars: number
  rating: number | null
  platform: "liteapi-sandbox"
  deepLinks: DeepLinks
  source: "api" | "sample"
  fetchedAt: string
}

// DeepLinks
{
  makemytrip: string
  goibibo: string
  cleartrip: string
  skyscanner: string        // flights only
  googleFlights: string     // flights only
  bookingCom: string        // hotels only
  agoda: string             // hotels only
}
```

### API Gateway routes
| Method | Route | What it does |
|---|---|---|
| POST | /api/search | Runs flight-fetcher + hotel-fetcher in parallel, caches, returns merged result |
| POST | /api/chat | Runs the Strands Agent |
| GET | /api/refresh | Clears cache entry by cacheKey, re-fetches |
| GET | /api/links | Returns deep links for a given search |

### DynamoDB cache
- Table: `KatzCache`
- Partition key: `cacheKey` (string) — MD5 of JSON-serialized search params
- TTL attribute: `expiresAt` (epoch seconds, 600s from fetch)
- Value: full normalized response as JSON string

---

## Project structure

```
/Users/family/Documents/Katz/
  frontend/
    app/
      page.tsx                  ← search screen
      results/page.tsx          ← results dashboard
      api/
        search/route.ts         ← proxies to API Gateway
        chat/route.ts
    components/
      SearchForm.tsx
      ResultsTable.tsx
      BuddyPanel.tsx
      PriceCheckModal.tsx
      SourceBadge.tsx
    lib/
      liteapi.ts                ← LiteAPI client
      deepLinks.ts              ← URL builders
      types.ts                  ← shared TypeScript types
    tailwind.config.ts
  backend/
    lambdas/
      flight-fetcher/
        index.js
        liteapi.js
        normalize.js
        fallback.js             ← sample data
      hotel-fetcher/
        index.js
        liteapi.js
        normalize.js
        fallback.js
      link-builder/
        index.js
        platforms.js
      strands-agent/
        agent.py
        tools.py
    infrastructure/
      template.yaml             ← SAM template
  .env.local.example
  README.md
  plan.md
```

---

## Required env vars

```
LITEAPI_API_KEY=sand_xxxxxxxxxxxx
AWS_REGION=ap-south-1
DYNAMODB_TABLE=KatzCache
BEDROCK_MODEL_ID=anthropic.claude-3-haiku-20240307-v1:0
NEXT_PUBLIC_API_BASE_URL=       # API Gateway URL after deploy
```

---

## Phase-wise build plan

### Phase 0 — Setup ✅ (Done)
- LiteAPI account created, sandbox key in hand
- Flights API confirmed working (DEL→GOI tested)
- Hotels API confirmed working
- Bedrock model access requested in ap-south-1

---

### Phase 1 — Data layer (Tonight)
**Goal: a local script that returns a merged, normalized offer list for one search.**

- [ ] Write `flight-fetcher/liteapi.js` — OAuth + `POST /v3.0/flights/rates`
- [ ] Write `flight-fetcher/normalize.js` — maps LiteAPI response to Flight schema
- [ ] Write `flight-fetcher/fallback.js` — 4 realistic Indian routes in ₹, `source: "sample"`
- [ ] Write `flight-fetcher/index.js` — tries LiteAPI, falls back on error
- [ ] Write `hotel-fetcher/liteapi.js`, `normalize.js`, `fallback.js`, `index.js` — same pattern
- [ ] Write `link-builder/platforms.js` — URL builders for all 5 flight + 3 hotel platforms
- [ ] Write `link-builder/index.js` — returns full DeepLinks object
- [ ] Write `backend/cache.js` — DynamoDB read/write with TTL (shared module)
- [ ] Write `backend/test-search.js` — local runner that calls all three and prints merged output

**Milestone:** `node backend/test-search.js` returns normalized flights + hotels with correct source labels and working deep links.

---

### Phase 2 — Backend API (Tomorrow morning)
**Goal: a deployed API endpoint reachable from the internet.**

- [ ] Write `backend/infrastructure/template.yaml` — SAM template: 4 Lambdas, API Gateway, DynamoDB table, IAM roles
- [ ] Wire `POST /api/search` — parallel Promise.all, cache, return merged JSON
- [ ] Wire `GET /api/refresh` — delete cache key, re-fetch
- [ ] Wire `GET /api/links` — link-builder passthrough
- [ ] `sam build && sam deploy --guided` to `ap-south-1`
- [ ] Test all endpoints with curl

**Milestone:** `curl -X POST https://{id}.execute-api.ap-south-1.amazonaws.com/api/search` returns normalized data.

---

### Phase 3 — Frontend (Tomorrow afternoon)
**Goal: a deployed Amplify page, search to redirect, working on mobile.**

- [ ] `npx create-next-app@14 frontend` — TypeScript + Tailwind
- [ ] Tailwind config: deep blue `#0f172a`, frost white `#f0f9ff`, sky accent `#38bdf8`
- [ ] `SearchForm.tsx` — form + natural language box + preset buttons
- [ ] `ResultsTable.tsx` — flight/hotel rows, badges, freshness, platform buttons
- [ ] `SourceBadge.tsx` — colored chip: `liteapi-sandbox` (blue), `sample` (amber)
- [ ] `PriceCheckModal.tsx` — old vs new price, Continue / Cancel
- [ ] `BuddyPanel.tsx` — verdict placeholder (wired to AI in Phase 4)
- [ ] Next.js API route `/api/search` → calls deployed API Gateway
- [ ] Connect repo to Amplify, push, verify deployed URL
- [ ] Test from phone

**Milestone:** Deployed URL shows DEL→GOI results for Dec 24–26, 2 guests. 60-second screen recording saved as backup.

---

### Phase 4 — AI buddy (Tomorrow evening)
**Goal: Strands Agent gives a verdict using only fetched numbers.**

- [ ] Write `strands-agent/tools.py` — three tools: `flight_search`, `hotel_search`, `platform_links` (each calls the relevant Lambda)
- [ ] Write `strands-agent/agent.py` — system prompt: "Use only numbers from your tools. If a tool fails, say so. Never invent a price."
- [ ] Wire `POST /api/chat` to the agent Lambda
- [ ] Wire `BuddyPanel.tsx` to `/api/chat` — show verdict + pros/cons
- [ ] Add chat box → triggers new search on submit
- [ ] Test 5 prompts including one with a deliberately failing hotel tool
- [ ] Deploy updated SAM stack + Amplify push

**Milestone:** Verdict visible on results page. Agent attributes every number to tool output. Tested with 5 prompts.

---

### Phase 5 — Polish and hardening (Saturday)
**Goal: someone outside the team can use it without instructions.**

- [ ] Sort and filter controls (price, rating, stops, cancellation)
- [ ] `Cheapest`, `Best value`, `Free cancellation` badges
- [ ] Loading skeletons, empty state, error state
- [ ] Mobile layout — card view, buddy panel as bottom sheet
- [ ] `tsc --noEmit` passes with zero errors
- [ ] No secrets in repo (`git grep` check)
- [ ] Rate-limit handler: 429 from LiteAPI → 1s retry → fallback to sample
- [ ] Per-session call cap: 20 LiteAPI calls max (protects credits)
- [ ] Hand-check 10 searches vs airline site, record in `accuracy-table.md`
- [ ] Stretch: price watch with EventBridge + SNS

**Milestone:** Accuracy table done. Feature freeze.

---

### Phase 6 — Demo video (Saturday evening)
**Script (~3 min):**
- **0:00–0:20** — Riya's problem: Christmas trip, Delhi to Goa, 2 people, under ₹15k, doesn't want ten tabs open.
- **0:20–1:50** — Live search: type the query → results with timestamps and source labels → AI buddy verdict → click "Open on MakeMyTrip" → price-check modal → platform opens pre-filled.
- **1:50–2:30** — AWS console: Lambda, API Gateway, DynamoDB, Amplify, Bedrock. Architecture diagram.
- **2:30–3:00** — Accuracy table, known limits, what's next.

Upload to YouTube (public or unlisted). Verify it plays in a signed-out browser.

---

### Phase 7 — Submit (Sunday)
- [ ] README complete: what it is, architecture, how to run, env vars, data sources, AI tools used, accuracy results, known limits
- [ ] Repo is public
- [ ] Video link opens signed-out
- [ ] Submit on hackathon form — one submission per team
- [ ] Screenshot the confirmation

---

## Cut order if behind schedule

| Cut first | Impact |
|---|---|
| Price watch (EventBridge + SNS) | Low — stretch only |
| Chat box follow-ups | Medium — verdict still shows |
| Live LiteAPI hotel data (use sample) | Low — label it clearly |
| Extra platforms (keep 3–4) | Low |

**Never cut:**
- Flight search (LiteAPI or labeled sample fallback)
- Platform deep links and redirect
- Source labels and freshness timestamps
- AI buddy verdict
- Deployed on AWS (Amplify + Lambda + DynamoDB)

---

## Honest limits (for the writeup)

- Prices are from LiteAPI's sandbox — not what OTAs charge, not guaranteed to reflect real availability.
- Final prices and availability are confirmed on the platform where the user books.
- The app does not book anything.
- Prices are cached up to 10 minutes; the refresh button re-fetches.
- LiteAPI sandbox has limited flight inventory on some routes.

---

## AI tools used (keep updating for writeup)

- Kiro (AWS) — planning, architecture decisions, code generation

---

## Key links

- LiteAPI dashboard: https://connect.nuitee.com
- LiteAPI docs: https://docs.nuitee.com
- Hackathon page: https://www.wemakedevs.org/aws/winter
- AWS Console (ap-south-1): https://ap-south-1.console.aws.amazon.com
