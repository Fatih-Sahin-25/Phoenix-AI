# Phoenix AI v0.1 — Economic E-commerce Intelligence

Phoenix AI is a **read-only economic assistant** for a Shopify business. It connects Shopify performance with market signals, country/product intelligence, financial control, product scoring and user-defined business strategies.

> **Human decides. Phoenix analyzes.** Phoenix never buys, sells, transfers money, changes products, changes prices, or spends ad money in v0.1.

## What is included

- Shopify Admin GraphQL read-only integration
- Product, variant, inventory and order synchronization
- Country × product sales intelligence
- Market Intelligence provider layer
- Optional SerpAPI market connector
- Phoenix Score and Investment Score
- Multi-period product trend analysis
- Finance engine with KNOWN / UNKNOWN behavior
- Manual cash snapshot for current capital control
- Daily report
- Alerts and opportunity ranking
- Business Memory / Strategy Library
- Teach Phoenix your own economic rules in natural language
- AI provider abstraction
- Demo mode
- Configurable scheduler
- React + TypeScript command center
- Human decision boundary / permission level 0

## 1. Install Python

Install Python 3.12+ and verify:

```bash
python --version
```

## 2. Install Node.js

Install Node.js 20+ and verify:

```bash
node --version
npm --version
```

## 3. Open the repository

```bash
cd phoenix
```

## 4. Create Python virtual environment

Windows PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

macOS/Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

## 5. Install dependencies

```bash
pip install -r requirements.txt
cd frontend
npm install
cd ..
```

## 6. Create .env

Copy `.env.example` to `.env`.

For demo mode you can leave Shopify and AI credentials empty.

## 7. Start demo mode

Start the backend first:

```bash
python -m uvicorn backend.main:app --reload --port 8000
```

In another terminal:

```bash
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

Click **Load demo**. Phoenix creates realistic demo sales, countries, market signals, costs, marketing metrics, cash and a sample user strategy.

## 8. Backend start

```bash
python -m uvicorn backend.main:app --reload --port 8000
```

Health check:

```text
http://localhost:8000/api/health
```

## 9. Frontend start

```bash
cd frontend
npm run dev
```

## 10. Connect Shopify safely

Create an admin/custom app in your Shopify admin and give Phoenix only read scopes needed for the data you want to analyze. At minimum:

- `read_products`
- `read_orders`
- `read_inventory`

Put the credentials only in `.env`:

```env
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=your_read_only_token
SHOPIFY_API_VERSION=2026-07
```

Never commit `.env` to Git. It is ignored by `.gitignore`.

Phoenix uses Shopify's Admin GraphQL API and does not call write mutations.

Important: Shopify normally limits accessible orders to the last 60 days. Older order access requires the appropriate `read_all_orders` permission/approval.

## 11. First Shopify data sync

With the backend running, click **Shopify sync** in Phoenix or call:

```bash
curl -X POST http://localhost:8000/api/shopify/sync
```

Then refresh the dashboard.

## 12. First Phoenix report

Click **Daily report** or call:

```bash
curl -X POST http://localhost:8000/api/reports/daily
```

The latest report is available at:

```text
http://localhost:8000/api/reports/latest
```

## Market Intelligence

Default:

```env
MARKET_PROVIDER=demo
```

This is intentionally safe and local. For live search signals, configure the optional SerpAPI provider:

```env
MARKET_PROVIDER=serpapi
SERPAPI_KEY=your_key
```

Phoenix stores source, timestamp, metric, country and confidence for each market signal. If a market data source is missing, Phoenix shows `UNKNOWN` rather than inventing demand.

The provider layer is designed so additional connectors can be added without changing the scoring engine.

## Teach Phoenix your strategy

From the dashboard, use **Teach Phoenix your strategy**.

Example:

> Ich will nur Produkte ab 40% Marge priorisieren.

Phoenix stores the rule in its Strategy Library. If an AI provider is configured, the AI can translate the natural-language rule into structured conditions. A deterministic fallback is included for common margin/growth instructions.

Strategies are recommendation rules only in v0.1.

## Financial truth model

Phoenix distinguishes:

- `KNOWN` — enough source data exists
- `UNKNOWN` — required data is missing
- `ESTIMATED` — a future provider may supply an explicitly labelled estimate

Phoenix does not fabricate bank cash. The dashboard has a **cash snapshot** so you can manually enter your current cash, tax reserve and liabilities. A future bank connector can replace this manual source.

## Architecture

```text
phoenix/
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   ├── scheduler.py
│   ├── models/
│   ├── services/
│   │   ├── shopify.py
│   │   ├── sync.py
│   │   ├── market.py
│   │   ├── country.py
│   │   ├── strategies.py
│   │   ├── finance.py
│   │   ├── products.py
│   │   ├── reports.py
│   │   ├── demo.py
│   │   └── ai.py
│   └── engines/
├── frontend/
│   └── src/
├── data/
├── reports/
├── .env.example
├── requirements.txt
└── README.md
```

## Core data flow

```text
Shopify ───────┐
               ├── Data Layer ── Product Intelligence ──┐
Market sources ─┤                                       │
               ├── Finance Engine ─────────────────────┤
User strategies┘                                       ├── Phoenix AI
                                                       │
Country/Product intelligence ─────────────────────────┤
                                                       ↓
                                             Recommendation
                                                       ↓
                                                    YOU
```

## Test checklist

1. Start backend.
2. Open `/api/health`.
3. Click **Load demo**.
4. Confirm the dashboard shows `DEMO MODE`.
5. Confirm countries appear.
6. Confirm Product × Country information appears.
7. Confirm Investment Score appears for demo products.
8. Ask Phoenix: `Welches Produkt lohnt sich aktuell am meisten?`
9. Teach a strategy.
10. Confirm it appears in Strategy Library.
11. Generate Daily Report.
12. Confirm finance and cash fields are labelled correctly.
13. Only after demo verification, configure Shopify.
14. Run Shopify sync.
15. Verify real products, orders and inventory.

## Security boundary

v0.1 is permanently configured for:

```text
LEVEL 0 — READ ONLY
```

Phoenix can analyze and recommend. It cannot execute commercial transactions.

The later permission levels are architectural placeholders only:

```text
LEVEL 0 — READ ONLY
LEVEL 1 — RECOMMEND
LEVEL 2 — EXECUTE WITH APPROVAL
LEVEL 3 — LIMITED AUTONOMY
```

No automatic buying or selling is implemented.
