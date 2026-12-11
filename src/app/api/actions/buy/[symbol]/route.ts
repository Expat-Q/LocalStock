import { NextRequest, NextResponse } from "next/server";
import { TOKENIZED_STOCKS } from "@/lib/catalog";
import { buildJupiterSwap, fetchJupiterQuote } from "@/lib/jupiter";

const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

const ACTION_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, Content-Encoding, Accept-Encoding, X-Accept-Action-Version, X-Accept-Blockchain-Ids",
  "X-Action-Version": "2.1.3",
  "X-Blockchain-Ids": "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: ACTION_HEADERS });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ symbol: string }> }
) {
  const { symbol } = await context.params;
  const stock =
    TOKENIZED_STOCKS.find((s) => s.symbol.toLowerCase() === symbol.toLowerCase()) ??
    TOKENIZED_STOCKS[0];

  const baseHref = `${req.nextUrl.origin}/api/actions/buy/${stock.symbol}`;

  return NextResponse.json(
    {
      type: "action",
      icon: stock.logoUrl,
      title: `Buy Fractional ${stock.company} (${stock.symbol}) on Solana`,
      description: `LocalStock Blink — Protect your local savings by buying fractional U.S. stock shares (${stock.symbol}) with USDC on Solana via Jupiter. Powered by CoinGecko Multi-Currency API.`,
      label: `Buy ${stock.symbol}`,
      links: {
        actions: [
          { label: "Buy $5", href: `${baseHref}?amount=5` },
          { label: "Buy $25", href: `${baseHref}?amount=25` },
          { label: "Buy $50", href: `${baseHref}?amount=50` },
          {
            label: "Custom USD",
            href: `${baseHref}?amount={amount}`,
            parameters: [
              {
                name: "amount",
                label: "Amount in USDC (e.g. 15)",
                required: true,
              },
            ],
          },
        ],
      },
    },
    { headers: ACTION_HEADERS }
  );
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ symbol: string }> }
) {
  try {
    const { symbol } = await context.params;
    const stock =
      TOKENIZED_STOCKS.find((s) => s.symbol.toLowerCase() === symbol.toLowerCase()) ??
      TOKENIZED_STOCKS[0];

    const body = (await req.json()) as { account?: string };
    const account = body.account?.trim();
    if (!account) {
      return NextResponse.json(
        { message: "Missing Solana wallet account in Action POST body." },
        { status: 400, headers: ACTION_HEADERS }
      );
    }

    const amountUsd = Math.max(1, Number(req.nextUrl.searchParams.get("amount") ?? "5") || 5);
    const rawUsdc = String(Math.floor(amountUsd * 1e6));

    const quote = await fetchJupiterQuote({
      inputMint: USDC_MINT,
      outputMint: stock.mint,
      amount: rawUsdc,
      slippageBps: 100,
    });

    const { swapTransaction: transaction } = await buildJupiterSwap({
      userPublicKey: account,
      quoteResponse: quote.rawQuote,
    });

    const estShares = (Number(quote.outAmount) / 10 ** stock.decimals).toFixed(6);

    return NextResponse.json(
      {
        type: "transaction",
        transaction,
        message: `Buy ~$${amountUsd} of ${stock.company} (${estShares} ${stock.symbol}) via LocalStock + Jupiter`,
      },
      { headers: ACTION_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : "Failed to build Solana Action transaction." },
      { status: 500, headers: ACTION_HEADERS }
    );
  }
}
