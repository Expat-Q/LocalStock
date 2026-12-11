export interface TokenizedStockMeta {
  id: string;        // Verified CoinGecko coin ID
  symbol: string;    // Onchain ticker
  company: string;   // Everyday company / index name
  tagline: string;   // Plain-English description
  mint: string;      // Verified Solana Mainnet SPL mint address
  decimals: number;  // Verified xStocks SPL decimals (8)
  logoUrl: string;   // Official CoinGecko CDN logo URL
}

export interface LocalStablecoinMeta {
  symbol: string;
  name: string;
  mint: string;
  decimals: number;
}

export interface FiatCurrencyMeta {
  code: string;           // CoinGecko supported vs_currency code
  symbol: string;
  name: string;
  country: string;
  defaultMonthly: number; // Sensible everyday monthly savings preset
  quickBuyLocal: [number, number, number, number]; // Everyday local-currency quick-buy presets
  localStablecoin?: LocalStablecoinMeta; // Verified Solana SPL stablecoin with live Jupiter liquidity
}

export const TOKENIZED_STOCKS: TokenizedStockMeta[] = [
  {
    id: "sp500-xstock",
    symbol: "SPYx",
    company: "S&P 500 Index",
    tagline: "Top 500 U.S. companies in one share",
    mint: "XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W",
    decimals: 8,
    logoUrl: "https://coin-images.coingecko.com/coins/images/66695/large/Ticker_SPX__Company_Name_SP500__size_200x200_2x.png?1750266819",
  },
  {
    id: "nvidia-xstock",
    symbol: "NVDAx",
    company: "NVIDIA",
    tagline: "AI chips & data-center leader",
    mint: "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh",
    decimals: 8,
    logoUrl: "https://coin-images.coingecko.com/coins/images/55633/large/Ticker_NVDA__Company_Name_NVIDIA_Corp__size_200x200_2x.png?1746862704",
  },
  {
    id: "apple-xstock",
    symbol: "AAPLx",
    company: "Apple",
    tagline: "iPhone, Mac & global services",
    mint: "XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp",
    decimals: 8,
    logoUrl: "https://coin-images.coingecko.com/coins/images/55586/large/Ticker_AAPL__Company_Name_Apple_Inc.__size_200x200_2x.png?1746807196",
  },
  {
    id: "tesla-xstock",
    symbol: "TSLAx",
    company: "Tesla",
    tagline: "Electric vehicles & energy storage",
    mint: "XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB",
    decimals: 8,
    logoUrl: "https://coin-images.coingecko.com/coins/images/55638/large/Ticker_TSLA__Company_Name_Tesla_Inc.__size_200x200_2x.png?1746863299",
  },
  {
    id: "alphabet-xstock",
    symbol: "GOOGLx",
    company: "Alphabet (Google)",
    tagline: "Search, YouTube & cloud computing",
    mint: "XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN",
    decimals: 8,
    logoUrl: "https://coin-images.coingecko.com/coins/images/55610/large/Ticker_GOOG__Company_Name_Alphabet_Inc.__size_200x200_2x.png?1746858803",
  },
  {
    id: "amazon-xstock",
    symbol: "AMZNx",
    company: "Amazon",
    tagline: "Global e-commerce & AWS cloud",
    mint: "Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg",
    decimals: 8,
    logoUrl: "https://coin-images.coingecko.com/coins/images/55590/large/Ticker_AMZN__Company_Name_Amazon.com_Inc.__size_200x200_2x.png?1746809003",
  },
  {
    id: "microsoft-xstock",
    symbol: "MSFTx",
    company: "Microsoft",
    tagline: "Enterprise software & Azure AI",
    mint: "XspzcW1PRtgf6Wj92HCiZdjzKCyFekVD8P5Ueh3dRMX",
    decimals: 8,
    logoUrl: "https://coin-images.coingecko.com/coins/images/55630/large/Ticker_MSFT__Company_Name_Microsoft_Inc.__size_200x200_2x.png?1746862508",
  },
  {
    id: "meta-xstock",
    symbol: "METAx",
    company: "Meta",
    tagline: "Instagram, WhatsApp & social platforms",
    mint: "Xsa62P5mvPszXL1krVUnU5ar38bBSVcWAB6fmPCo5Zu",
    decimals: 8,
    logoUrl: "https://coin-images.coingecko.com/coins/images/55628/large/Ticker_META__Company_Name_Meta_Platforms_Inc.__size_200x200_2x.png?1746862467",
  },
];

// Supported directly by CoinGecko's 63 fiat vs_currencies
export const SUPPORTED_CURRENCIES: FiatCurrencyMeta[] = [
  { code: "ngn", symbol: "₦", name: "Nigerian Naira", country: "Nigeria", defaultMonthly: 150000, quickBuyLocal: [10000, 35000, 75000, 150000] },
  { code: "inr", symbol: "₹", name: "Indian Rupee", country: "India", defaultMonthly: 10000, quickBuyLocal: [500, 2000, 5000, 10000] },
  { code: "php", symbol: "₱", name: "Philippine Peso", country: "Philippines", defaultMonthly: 6000, quickBuyLocal: [300, 1500, 3000, 6000] },
  { code: "brl", symbol: "R$", name: "Brazilian Real", country: "Brazil", defaultMonthly: 500, quickBuyLocal: [30, 150, 300, 500] },
  { code: "ars", symbol: "ARS ", name: "Argentine Peso", country: "Argentina", defaultMonthly: 120000, quickBuyLocal: [6000, 30000, 60000, 120000] },
  { code: "try", symbol: "₺", name: "Turkish Lira", country: "Turkey", defaultMonthly: 4000, quickBuyLocal: [200, 1000, 2000, 4000] },
  { code: "zar", symbol: "R", name: "South African Rand", country: "South Africa", defaultMonthly: 2000, quickBuyLocal: [100, 500, 1000, 2000] },
  { code: "idr", symbol: "Rp ", name: "Indonesian Rupiah", country: "Indonesia", defaultMonthly: 1500000, quickBuyLocal: [100000, 400000, 800000, 1500000] },
  { code: "vnd", symbol: "₫", name: "Vietnamese Dong", country: "Vietnam", defaultMonthly: 2500000, quickBuyLocal: [150000, 650000, 1250000, 2500000] },
  {
    code: "mxn",
    symbol: "MX$",
    name: "Mexican Peso",
    country: "Mexico",
    defaultMonthly: 2000,
    quickBuyLocal: [100, 500, 1000, 2000],
    localStablecoin: {
      symbol: "MXNe",
      name: "Mexican Peso Stablecoin",
      mint: "6zYgzrT7X2wi9a9NeMtUvUWLLmf2a8vBsbYkocYdB9wa",
      decimals: 9,
    },
  },
  { code: "gbp", symbol: "£", name: "British Pound", country: "United Kingdom", defaultMonthly: 100, quickBuyLocal: [5, 20, 50, 100] },
  {
    code: "eur",
    symbol: "€",
    name: "Euro",
    country: "Eurozone",
    defaultMonthly: 100,
    quickBuyLocal: [5, 25, 50, 100],
    localStablecoin: {
      symbol: "EURC",
      name: "Circle Euro Coin",
      mint: "HzwqbKZw8HxMN6bF2yFZNrht3c2iXXzpKcFu7uBEDKtr",
      decimals: 6,
    },
  },
  { code: "usd", symbol: "$", name: "US Dollar", country: "United States", defaultMonthly: 100, quickBuyLocal: [5, 25, 50, 100] },
];

export function findStockById(id: string): TokenizedStockMeta {
  return TOKENIZED_STOCKS.find((s) => s.id === id) ?? TOKENIZED_STOCKS[0];
}

export function findCurrencyByCode(code: string): FiatCurrencyMeta {
  return SUPPORTED_CURRENCIES.find((c) => c.code === code.toLowerCase()) ?? SUPPORTED_CURRENCIES[0];
}
