# Katz ✈️ — Your Winter Trip, Sorted

A travel buddy for students planning a Christmas or winter trip. Enter your trip details, compare flight and hotel prices side by side, get an AI verdict, and click through to book on MakeMyTrip, Goibibo, Booking.com, or any supported platform.

Built for **WeMakeDevs × AWS Winter Hacks** (Dec 17–20, 2026).

---

## What it does

1. **Search** — Fill the form or type a natural-language query ("Cheap Goa trip for 2 over Christmas").
2. **Fetch** — Backend calls LiteAPI for flight and hotel prices in parallel, caches results in DynamoDB for 10 minutes.
3. **Compare** — Results dashboard shows flights and hotels with price, source label, and freshness timestamp.
4. **Decide** — AI buddy (AWS Strands Agent on Bedrock Nova Lite) gives a 2–3 sentence verdict using only fetched data.
5. **Redirect** — Click any platform button to open a pre-filled booking page. Stale prices show a confirmation modal first.

---

## How to run locally

### Frontend

```bash
cd /Users/family/Documents/Katz/frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without `NEXT_PUBLIC_API_BASE_URL` set, the app shows sample data for DEL→GOA Dec 24–26.

### Backend

Requires AWS CLI and SAM CLI.

```bash
cd /Users/family/Documents/Katz/backend/infrastructure
sam build
sam deploy --guided
```

Provide your `LiteApiKey` when prompted. After deploy, copy the API Gateway URL to `NEXT_PUBLIC_API_BASE_URL` in `frontend/.env.local`.

---

## Environment variables

Copy `.env.local.example` to `frontend/.env.local` and fill in values.

| Variable | Description |
|---|---|
| `LITE_API_KEY` | LiteAPI sandbox key (starts with `sand_`) |
| `AWS_REGION` | Lambda/DynamoDB region (`ap-south-1`) |
| `DYNAMODB_TABLE` | DynamoDB table name (`KatzCache`) |
| `BEDROCK_REGION` | Bedrock region (`eu-north-1`) |
| `BEDROCK_MODEL_ID` | Bedrock model (`amazon.nova-lite-v1:0`) |
| `NEXT_PUBLIC_API_BASE_URL` | API Gateway URL after deploy |

---

## Deploy steps

1. `sam build && sam deploy --guided` from `backend/infrastructure/`.
2. Copy the `ApiUrl` output to `NEXT_PUBLIC_API_BASE_URL`.
3. Push `frontend/` to a git repo connected to AWS Amplify, or run `amplify publish`.

---

## Data sources

- **Flights**: LiteAPI (Nuitee) sandbox — `POST /v3.0/flights/rates`. Sandbox fares, not live OTA prices.
- **Hotels**: LiteAPI (Nuitee) sandbox — `GET /v3.0/data/hotels` + `POST /v3.0/hotels/rates`.
- **Fallback**: Hardcoded sample data (labeled ⚠ Sample data) used when API is unavailable.

> Prices are from LiteAPI's sandbox. Final prices and availability are confirmed on the platform where you book.

---

## AI tools used

- **AWS Strands Agents** — agent framework for the Katz buddy panel
- **Amazon Bedrock Nova Lite** (`amazon.nova-lite-v1:0`, `eu-north-1`) — language model
- **Kiro (AWS)** — planning, architecture, and code generation

---

## Known limits

- LiteAPI sandbox has limited flight inventory on some routes. If no flights return, the app shows labeled sample data.
- Prices are cached up to 10 minutes. Use the Refresh button to re-fetch.
- The app does not book anything — all booking happens on the platform you click through to.
- Bedrock access requires AWS credentials with `bedrock:InvokeModel` permission in `eu-north-1`.
- No authentication. This is a demo/hackathon project.
