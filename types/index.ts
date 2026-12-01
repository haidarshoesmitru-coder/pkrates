export type TrendDirection = "up" | "down" | "flat";

export interface RatePoint {
  label: string;
  value: number;
}

export interface GoldCityRate {
  city: string;
  karat24: number;
  karat22: number;
  karat21: number;
  karat18: number;
  changeAmount: number;
  changePercent: number;
  trend: TrendDirection;
  sparkline: number[];
  effectiveAt: string;
  publishedAt: string;
}

/** Mirrors GoldCityRate's shape exactly; Silver is quoted by
 * fineness (999 fine / 925 sterling) rather than karat in the
 * Pakistani market, so it has 2 purity fields instead of 4. */
export interface SilverCityRate {
  city: string;
  fine999: number;
  sterling925: number;
  changeAmount: number;
  changePercent: number;
  trend: TrendDirection;
  sparkline: number[];
  effectiveAt: string;
  publishedAt: string;
}

export interface CurrencyRate {
  code: string;
  name: string;
  flag: string;
  interbankBuy: number;
  interbankSell: number;
  openBuy: number;
  openSell: number;
  changePercent: number;
  trend: TrendDirection;
  effectiveAt: string;
  publishedAt: string;
  sourceName: string;
}

export interface FuelPrice {
  type: string;
  pricePerLiter: number;
  changeAmount: number;
  changePercent: number;
  trend: TrendDirection;
  effectiveFrom: string;
  effectiveAt: string;
  publishedAt: string;
  nextReviewEstimate: string;
}

export interface CementCityRate {
  brand: string;
  city: string;
  pricePerBag: number;
  changePercent: number;
  trend: TrendDirection;
  sparkline: number[];
  effectiveAt: string;
  publishedAt: string;
}

export interface SteelCityRate {
  grade: string;
  city: string;
  pricePerMaund: number;
  pricePerTon: number;
  changePercent: number;
  trend: TrendDirection;
  sparkline: number[];
  effectiveAt: string;
  publishedAt: string;
}

export interface CryptoRate {
  symbol: string;
  name: string;
  priceUsd: number;
  pricePkr: number;
  changePercent: number;
  trend: TrendDirection;
  sparkline: number[];
  effectiveAt: string;
}

export interface PrizeBondWinnerTier {
  tier: number;
  prizeAmount?: string;
  bondNumbers: string[];
}

export interface PrizeBondDraw {
  denomination: string;
  drawNumber: number;
  city: string;
  date: string;
  status: "upcoming" | "completed";
  firstPrize?: string;
  winners?: PrizeBondWinnerTier[];
}

export interface BondSearchResult {
  bondNumber: string;
  denomination: string;
  drawNumber: number;
  city: string;
  date: string;
  tier: number;
  prizeAmount?: string;
}

export interface Mover {
  category: "Gold" | "Currency" | "Crypto" | "Cement" | "Steel";
  label: string;
  sublabel: string;
  changePercent: number;
  changeAmount: string;
  trend: TrendDirection;
}

export interface SentimentSignal {
  category: string;
  mood: "bullish" | "bearish" | "neutral" | "volatile";
  score: number;
  note: string;
}

export interface CategoryCard {
  slug: string;
  title: string;
  description: string;
  headlineValue: string;
  headlineLabel: string;
  trend: TrendDirection;
  changePercent: number;
  icon: string;
}
