import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { fetchJupiterQuote } from "@/lib/jupiter";

export const runtime = "nodejs";

const schema = z.object({
  inputMint: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/),
  outputMint: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/),
  amount: z.string().regex(/^\d+$/),
  slippageBps: z.coerce.number().int().min(10).max(300).default(100),
});

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const parsed = schema.safeParse({
    inputMint: sp.get("inputMint") ?? "",
    outputMint: sp.get("outputMint") ?? "",
    amount: sp.get("amount") ?? "",
    slippageBps: sp.get("slippageBps") ?? 100,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_PARAMS", message: "Invalid quote params." }, { status: 400 });
  }

  try {
    const quote = await fetchJupiterQuote(parsed.data);
    return NextResponse.json(quote);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to fetch swap quote.";
    return NextResponse.json({ error: "QUOTE_FAILED", message }, { status: 502 });
  }
}
