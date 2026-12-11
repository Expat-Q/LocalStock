const CG_BASE = "https://pro-api.coingecko.com/api/v3";

function getHeaders(): HeadersInit {
  const apiKey = process.env.COINGECKO_API_KEY;
  if (!apiKey) throw new Error("COINGECKO_API_KEY is not configured.");
  return { "x-cg-pro-api-key": apiKey, Accept: "application/json" };
}

async function cgFetch<T>(path: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${CG_BASE}${path}`, {
      headers: getHeaders(),
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status} on ${path}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export interface PricePoint {
  timestamp: number;
  priceLocal: number;
  priceUsd: number;
}

export async function fetchStockMultiCurrencyHistory(params: {
  coinId: string;
  vsCurrency: string;
  days: number | "max";
}): Promise<{
  points: PricePoint[];
  fxRateLocalPerUsd: number;
  currentPriceLocal: number;
  currentPriceUsd: number;
  solPriceUsd: number;
}> {
  const daysParam = params.days === "max" ? "max" : String(params.days);
  const [localChart, usdChart, livePrices] = await Promise.all([
    cgFetch<{ prices: [number, number][] }>(
      `/coins/${params.coinId}/market_chart?vs_currency=${params.vsCurrency}&days=${daysParam}&interval=daily`
    ),
    cgFetch<{ prices: [number, number][] }>(
      `/coins/${params.coinId}/market_chart?vs_currency=usd&days=${daysParam}&interval=daily`
    ),
    cgFetch<Record<string, Record<string, number>>>(
      `/simple/price?ids=${params.coinId},usd-coin,solana&vs_currencies=usd,${params.vsCurrency}`
    ),
  ]);

  const localPrices = localChart.prices ?? [];
  const usdPrices = usdChart.prices ?? [];
  const len = Math.min(localPrices.length, usdPrices.length);

  const points: PricePoint[] = [];
  for (let i = 0; i < len; i++) {
    const [ts, pLocal] = localPrices[i];
    const pUsd = usdPrices[i]?.[1] ?? 0;
    if (pLocal > 0 && pUsd > 0) {
      points.push({ timestamp: ts, priceLocal: pLocal, priceUsd: pUsd });
    }
  }

  const fxRateLocalPerUsd =
    livePrices["usd-coin"]?.[params.vsCurrency] ??
    (points.length > 0 ? points[points.length - 1].priceLocal / points[points.length - 1].priceUsd : 1);

  const currentPriceLocal =
    livePrices[params.coinId]?.[params.vsCurrency] ??
    points[points.length - 1]?.priceLocal ??
    0;
  const currentPriceUsd =
    livePrices[params.coinId]?.usd ?? points[points.length - 1]?.priceUsd ?? 0;
  const solPriceUsd = livePrices["solana"]?.usd ?? 60;

  return {
    points,
    fxRateLocalPerUsd,
    currentPriceLocal,
    currentPriceUsd,
    solPriceUsd,
  };
}
