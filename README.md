# LocalStock — Global U.S. Stocks in Your Local Currency

> **Long Tail: A CoinGecko API Hackathon on Solana — Consumer Apps Track**
>
> Turn raw USD-only Solana `xStocks` into real **local-currency Purchasing Power Statements** across 13 global currencies — powered by **CoinGecko's Multi-Currency API**, **Jupiter Swaps (`EURC` / `MXNe` / `USDC` / `SOL`)**, and **self-hosted Solana Blinks**.

- **GitHub Repository:** [https://github.com/Expat-Q/LocalStock](https://github.com/Expat-Q/LocalStock)
- **Demo Video:** `LocalStock-Demo.mp4` *(76s 1080p walkthrough — attach YouTube / X link upon submission)*

---

## The Problem (The CoinGecko × Solana Data Gap)

Tokenized U.S. stocks on Solana (`NVDAx`, `SPYx`, `AAPLx`, `TSLAx`) only trade in **raw USD/USDC on-chain**. For everyday savers in Lagos (`NGN`), Mumbai (`INR`), Manila (`PHP`), São Paulo (`BRL`), Buenos Aires (`ARS`), or Istanbul (`TRY`), on-chain DEX quotes expose:
- **Zero local-currency FX pricing**,
- **Zero historical local purchasing-power comparisons**, and
- **Zero verified asset logos or plain-English context**.

Without a unified multi-currency market-data layer, global savers locked out of U.S. brokerages cannot even see what a tokenized U.S. stock truly costs — or would have protected — in their own currency.

---

## The Solution & Architecture

**LocalStock** uses **CoinGecko's Multi-Currency Global Fiat API** as the core engine to bridge everyday local savers to fractional U.S. stocks on Solana:

```text
Local Saver (13 Currencies: NGN, ARS, TRY, BRL, INR, PHP, EUR, MXN, ...)
       │
       ▼
CoinGecko Multi-Currency API (Server-Side Proxied + TTL Cached)
  ├── GET /api/v3/simple/price?vs_currencies=usd,{fiat}   → Live 13-currency FX & share pricing
  ├── GET /api/v3/coins/{id}/market_chart?vs_currency=... → Real daily local vs. USD DCA history
  └── Verified CoinGecko Asset Logos & Metadata           → Banknote-grade trust UX
       │
       ▼
LocalStock Purchasing Power Statement (/shield)
  ├── Unmistakable Cash vs. xStock Verdict Stamp + Dual-Line Chart + Custom Weeks
  ├── "How We Calculated This" Audit Drawer (cites exact CoinGecko endpoints & math)
  ├── 1-Click 1200×675 PNG Share Card for X + Printable PDF Statement
  └── Two-Way Fractional Buy & Sell (Local Currency or USD)
       │
       ├──► Jupiter Swap API v1 (USDC / SOL / EURC / MXNe → xStocks on Solana Mainnet)
       └──► Self-Hosted Solana Blink Card (/blink/[symbol] + /actions.json + /api/rpc proxy)
```

---

## Core Features

1. **Multi-Currency Purchasing Power Reality Check (13 Global Currencies):** Pick your local currency (`NGN`, `INR`, `PHP`, `BRL`, `ARS`, `TRY`, `ZAR`, `IDR`, `VND`, `MXN`, `GBP`, `EUR`, `USD`), enter weekly or monthly savings, pick any of 8 verified Solana `xStocks` (`SPYx`, `NVDAx`, `AAPLx`, `TSLAx`, `GOOGLx`, `AMZNx`, `MSFTx`, `METAx`), and compare across `1M`, `3M`, `6M`, `1Y`, `All`, or **Custom Weeks**.
2. **Verifiable Historical Math (Zero Mock Data):** Isolates **stock market return** vs. **local currency depreciation** using parallel CoinGecko `vs_currency={fiat}` and `vs_currency=usd` series, backed by an inline **"How We Calculated This"** audit drawer.
3. **Two-Way Local-Currency Buy & Sell via Jupiter:** Enter trade sizes in your own currency (`₦`, `₹`, `R$`, `₱`, `€`, `MX$`) or `USD`. Buy or sell fractional shares on Solana Mainnet via **Jupiter Swap API v1** using `USDC`, `SOL`, or native on-chain local stablecoins (**`EURC`** for Euro, **`MXNe`** for Mexican Peso).
4. **1-Click PNG Share Card & Printable PDF:** Exports a `1200×675` banknote-style PNG statement card with an embedded dual-line sparkline and CoinGecko attribution, ready for X or WhatsApp.
5. **Self-Hosted Solana Actions & Blinks (`/blink/[symbol]` + `/actions.json`):** Shareable 1-click Blink cards (`/blink/NVDAx`, `/blink/SPYx`) backed by spec-compliant `/api/actions/buy/[symbol]` (`$5`, `$25`, `$50`, or custom USDC) and a server-side `/api/rpc` failover proxy so wallet signing never hits public RPC `403` errors.

---

## Screenshots

| Landing & Value Proposition | Live Multi-Currency Banknote Statement | Self-Hosted Solana Blink (`/blink/NVDAx`) |
| :---: | :---: | :---: |
| ![LocalStock Landing](docs/screenshots/01-landing.png) | ![LocalStock Statement](docs/screenshots/02-statement.png) | ![LocalStock Solana Blink](docs/screenshots/03-solana-blink.png) |

---

## How CoinGecko API Is Used

| CoinGecko Endpoint | Purpose in LocalStock |
|---|---|
| `GET /api/v3/coins/{id}/market_chart?vs_currency={fiat}&days={days}` | Fetches historical tokenized U.S. stock prices directly in the user's selected local fiat currency across 13 global currencies |
| `GET /api/v3/coins/{id}/market_chart?vs_currency=usd&days={days}` | Fetches the parallel USD stock curve to separate **equity performance** from **local FX depreciation** |
| `GET /api/v3/simple/price?ids=usd-coin,solana,{stock}&vs_currencies=usd,{fiat}` | Computes live FX rates (`1 USD = X local currency`) and live share/SOL/local-currency conversion for Jupiter quotes |

*All CoinGecko calls run server-side through Next.js API routes with in-memory TTL caching — API keys never touch the browser. Data provided by [CoinGecko API](https://www.coingecko.com/en/api?utm_source=localstock&utm_medium=referral).*

---

## How Solana Is Used

1. **Solana Mainnet Tokenized Equities (`xStocks`):** Supports 8 verified Solana SPL tokenized U.S. stocks (`SPYx`, `NVDAx`, `AAPLx`, `TSLAx`, `GOOGLx`, `AMZNx`, `MSFTx`, `METAx`).
2. **Non-Custodial Two-Way Jupiter Swaps:** Connects Phantom, Solflare, and Backpack via `@solana/wallet-adapter-react` to execute live two-way Buy/Sell swaps on Solana Mainnet via **Jupiter Swap API v1** using `USDC`, `SOL`, or native local-currency stablecoins (**`EURC`**, **`MXNe`**).
3. **Self-Hosted Solana Actions & Blinks (`/actions.json`, `/api/actions/buy/[symbol]`, `/blink/[symbol]`):** Spec-compliant Solana Action v2.1.3 endpoints let users share 1-click fractional stock purchase links (`$5`, `$25`, `$50`, or custom USDC).
4. **Server-Side Solana RPC Proxy (`/api/rpc`):** Failover mainnet RPC proxy (`solana-rpc.publicnode.com` + `mainnet-beta`) so wallet balance checks and transaction signing never hit browser `403` blocks.

---

## Verified Solana Mainnet Mints

| Asset | Symbol | Verified Solana SPL Mint | Decimals |
|---|---|---|---|
| S&P 500 Index | `SPYx` | `XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W` | 8 |
| NVIDIA | `NVDAx` | `Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh` | 8 |
| Apple | `AAPLx` | `XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp` | 8 |
| Tesla | `TSLAx` | `XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB` | 8 |
| Alphabet | `GOOGLx` | `XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN` | 8 |
| Amazon | `AMZNx` | `Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg` | 8 |
| Microsoft | `MSFTx` | `XspzcW1PRtgf6Wj92HCiZdjzKCyFekVD8P5Ueh3dRMX` | 8 |
| Meta | `METAx` | `Xsa62P5mvPszXL1krVUnU5ar38bBSVcWAB6fmPCo5Zu` | 8 |
| Circle Euro Coin | `EURC` | `HzwqbKZw8HxMN6bF2yFZNrht3c2iXXzpKcFu7uBEDKtr` | 6 |
| Mexican Peso Stablecoin | `MXNe` | `6zYgzrT7X2wi9a9NeMtUvUWLLmf2a8vBsbYkocYdB9wa` | 9 |
| USD Coin | `USDC` | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | 6 |

---

## Launch Locally (Under 60 Seconds)

### Prerequisites
- **Node.js 20+** and **npm**
- A **CoinGecko API Key** (Demo or Analyst/Pro key from [coingecko.com/en/api](https://www.coingecko.com/en/api))

### 1. Clone & Install
```bash
git clone https://github.com/Expat-Q/LocalStock.git
cd LocalStock
npm install
```

### 2. Configure `.env.local`
```bash
cp .env.example .env.local
```
```env
# CoinGecko Analyst/Pro key (for free Demo key, set COINGECKO_API_BASE=https://api.coingecko.com/api/v3)
COINGECKO_API_KEY=your_coingecko_api_key_here
COINGECKO_API_BASE=https://pro-api.coingecko.com/api/v3

# Optional — Solana Mainnet RPC (proxied server-side via /api/rpc)
SOLANA_RPC_URL=https://solana-rpc.publicnode.com
```

### 3. Run Tests (`2/2` Vitest Passing) & Start
```bash
npm run test
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** (Statement: `/shield` • Self-Hosted Blink: `/blink/NVDAx`).

---

## Quick Judge Walkthrough (2 Minutes)

1. **Landing → Statement (`/shield`):** Click **Build My Statement** — loads `Nigerian Naira (NGN)` + `₦150,000/mo` + `S&P 500 (SPYx)` with live CoinGecko data and official CoinGecko stock logos.
2. **Switch Currency, Stock & Custom Weeks:** Open the stock dropdown (official logos) to switch to `NVDAx`, test `1Y` or enter custom weeks, and try `EUR` / `MXN` to see `EURC` / `MXNe` appear in the Jupiter Trade Panel.
3. **Two-Way Local-Currency Execution:** Toggle between **Buy** and **Sell** and watch live Jupiter routing + price impact update in real time.
4. **Verify Proof, Share Card & Blink:** Expand **"How We Calculated This"**, click **"Download Share Card"** (`1200×675` PNG), and open `/blink/NVDAx` to test the self-hosted Solana Blink card.

---

## Tech Stack
- **Framework:** Next.js 15 (App Router, TypeScript), Tailwind CSS
- **Market Data:** CoinGecko Multi-Currency API (`market_chart` + `simple/price` + verified logos)
- **On-Chain Execution:** Solana Mainnet, Jupiter Swap API v1 (`lite-api.jup.ag`), Solana Actions / Blinks v2.1.3, `@solana/wallet-adapter-react`
- **Charts & Exports:** Recharts + HTML5 Canvas PNG Share Card generator

---

## Disclaimer
LocalStock is an informational savings simulator and non-custodial Solana swap interface. Historical performance does not guarantee future returns. Users maintain full custody of their wallets at all times.
