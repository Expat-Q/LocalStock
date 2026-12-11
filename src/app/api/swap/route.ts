import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { buildJupiterSwap, fetchJupiterQuote } from "@/lib/jupiter";

export const runtime = "nodejs";

const schema = z.object({
  account: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/),
  inputMint: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/),
  outputMint: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/),
  amount: z.string().regex(/^\d+$/),
  slippageBps: z.number().int().min(10).max(300).default(100),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON", message: "Malformed JSON." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_PARAMS", message: "Invalid swap params." }, { status: 400 });
  }

  try {
    const quote = await fetchJupiterQuote({
      inputMint: parsed.data.inputMint,
      outputMint: parsed.data.outputMint,
      amount: parsed.data.amount,
      slippageBps: parsed.data.slippageBps,
    });
    const built = await buildJupiterSwap({
      userPublicKey: parsed.data.account,
      quoteResponse: quote.rawQuote,
    });
    return NextResponse.json({
      transaction: built.swapTransaction,
      lastValidBlockHeight: built.lastValidBlockHeight,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Swap build failed.";
    return NextResponse.json({ error: "SWAP_FAILED", message }, { status: 502 });
  }
}
