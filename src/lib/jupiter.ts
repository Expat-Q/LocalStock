export interface JupiterQuote {
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  minOutAmount: string;
  priceImpactPct: number;
  slippageBps: number;
  routeLabel: string;
  quoteFetchedAt: number;
  rawQuote: unknown;
}

function getBaseUrl(): string {
  return process.env.JUPITER_API_KEY
    ? "https://api.jup.ag/swap/v1"
    : "https://lite-api.jup.ag/swap/v1";
}

function getHeaders(): HeadersInit {
  const h: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (process.env.JUPITER_API_KEY) h["x-api-key"] = process.env.JUPITER_API_KEY;
  return h;
}

export async function fetchJupiterQuote(params: {
  inputMint: string;
  outputMint: string;
  amount: string;
  slippageBps: number;
}): Promise<JupiterQuote> {
  const qs = new URLSearchParams({
    inputMint: params.inputMint,
    outputMint: params.outputMint,
    amount: params.amount,
    slippageBps: String(params.slippageBps),
  });
  const res = await fetch(`${getBaseUrl()}/quote?${qs.toString()}`, {
    headers: getHeaders(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Jupiter quote failed (HTTP ${res.status})`);
  const raw = (await res.json()) as {
    inputMint: string;
    outputMint: string;
    inAmount: string;
    outAmount: string;
    otherAmountThreshold: string;
    priceImpactPct: string;
    slippageBps: number;
    routePlan?: Array<{ swapInfo?: { label?: string } }>;
  };

  const labels = (raw.routePlan ?? [])
    .map((r) => r.swapInfo?.label)
    .filter((l): l is string => Boolean(l));

  return {
    inputMint: raw.inputMint,
    outputMint: raw.outputMint,
    inAmount: raw.inAmount,
    outAmount: raw.outAmount,
    minOutAmount: raw.otherAmountThreshold,
    priceImpactPct: Number(raw.priceImpactPct ?? 0) * 100,
    slippageBps: raw.slippageBps ?? params.slippageBps,
    routeLabel: labels.length > 0 ? Array.from(new Set(labels)).join(" + ") : "Jupiter",
    quoteFetchedAt: Date.now(),
    rawQuote: raw,
  };
}

export async function buildJupiterSwap(params: {
  userPublicKey: string;
  quoteResponse: unknown;
}): Promise<{ swapTransaction: string; lastValidBlockHeight: number }> {
  const res = await fetch(`${getBaseUrl()}/swap`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      quoteResponse: params.quoteResponse,
      userPublicKey: params.userPublicKey,
      wrapAndUnwrapSol: true,
      dynamicComputeUnitLimit: true,
      prioritizationFeeLamports: "auto",
    }),
  });
  if (!res.ok) throw new Error(`Jupiter swap build failed (HTTP ${res.status})`);
  return (await res.json()) as { swapTransaction: string; lastValidBlockHeight: number };
}
