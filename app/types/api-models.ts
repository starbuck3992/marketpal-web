// ============================================
// MarketPal API Response Models
// ============================================

// GET /stocks/search?query={query}
export interface StockSearchResult {
  id: string;
  ticker: string;
  name: string;
  logoUrl: string | null;
  exchange: string;
  sector: string;
}

// GET /stocks/{ticker}
export interface StockDetail {
  id: string;
  ticker: string;
  name: string;
  exchange: string;
  exchangeFullName: string;
  currency: string;
  sector: string;
  industry: string;
  country: string;
  cik: string | null;
  isin: string | null;
  cusip: string | null;
  logoUrl: string | null;
  isEtf: boolean;
  isAdr: boolean;
  isFund: boolean;
  isActive: boolean;
  price: number | null;
  change: number | null;
  changePct: number | null;
  marketCap: number | null;
  description: string | null;
  ceo: string | null;
  website: string | null;
  employees: number | null;
}
