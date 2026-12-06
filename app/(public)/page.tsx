import { Coins, Banknote, Fuel, Bitcoin } from "lucide-react";
import { HeroSection } from "@/components/home/hero-section";
import { SocialProofBar } from "@/components/home/social-proof-bar";
import { TickerStrip } from "@/components/home/ticker-strip";
import { MarketOverview } from "@/components/home/market-overview";
import { MarketSentimentSection } from "@/components/home/market-sentiment-section";
import { GoldSection } from "@/components/home/gold-section";
import { CurrencySection } from "@/components/home/currency-section";
import { PetrolSection } from "@/components/home/petrol-section";
import { PrizeBondSection } from "@/components/home/prize-bond-section";
import { MoversSection } from "@/components/home/movers-section";
import { CategoryGrid } from "@/components/home/category-grid";
import { TrustSection } from "@/components/home/trust-section";
import { NewsletterSection } from "@/components/home/newsletter-section";
import {
  getCachedGoldRates, getCachedSilverRates, getCurrencyRates, getFuelPrices, getCryptoRates,
  getCementRates, getSteelRates, getGoldHistoryByRange, computeLastUpdatedLabel,
} from "@/lib/data/rates";
import { getComparison } from "@/lib/data/history";
import { getPrizeBondDraws } from "@/lib/data/prize-bonds";
import { getActiveSources, getGoldKarats, getSilverPurities, getCities } from "@/lib/data/reference";
import { computeMarketSentiment } from "@/lib/data/sentiment";
import { CATEGORY_META } from "@/lib/categories-static";
import { formatPKR } from "@/lib/utils";
import type { Mover, CategoryCard, TrendDirection } from "@/types";

// The gold/silver boards are read through a shared cached reader
// (getCachedGoldRates / getCachedSilverRates) that never touches
// `cookies()` — so without this, Next would try to prerender this
// page at build time and hang on the live data fetch. The page is
// dynamic by design: every request reads the cached board.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  try {
  const [
    goldRates, silverRates, currencyRates, fuelPrices, cryptoRates,
    cementRates, steelRates, prizeBondDraws, goldHistoryByRange,
    activeSources, karats, silverPurities, cities,
  ] = await Promise.all([
    getCachedGoldRates(), getCachedSilverRates(), getCurrencyRates("open_market"), getFuelPrices(), getCryptoRates(),
    getCementRates(), getSteelRates(), getPrizeBondDraws(), getGoldHistoryByRange(),
    getActiveSources(), getGoldKarats(), getSilverPurities(), getCities(),
  ]);

  const lastUpdated = computeLastUpdatedLabel([
    ...goldRates.map((r) => r.publishedAt),
    ...silverRates.map((r) => r.publishedAt),
    ...currencyRates.map((r) => r.publishedAt),
    ...fuelPrices.map((r) => r.publishedAt),
    ...cryptoRates.map((r) => r.effectiveAt),
    ...cementRates.map((r) => r.publishedAt),
    ...steelRates.map((r) => r.publishedAt),
  ]);

  const karat24Id = karats.find((k) => k.label === "24K")?.id;
  const karachiId = cities.find((c) => c.name === "Karachi")?.id;
  const karachiGold = goldRates.find((r) => r.city === "Karachi") ?? goldRates[0];

  const goldComparison = goldRates.length
    ? await getComparison(
        "gold_rates", "rate_per_tola",
        { karat_id: karat24Id ?? -1, city_id: karachiId ?? -1, status: "published" },
        karachiGold.karat24
      )
    : {
        vsYesterday: { amount: 0, percent: 0, trend: "flat" as TrendDirection },
        vsLastWeek: { amount: 0, percent: 0, trend: "flat" as TrendDirection },
        vsLastMonth: { amount: 0, percent: 0, trend: "flat" as TrendDirection },
      };

  const overviewItems = [
    karachiGold && {
      id: "overview-gold-24k-karachi", icon: Coins, label: "Gold · 24K Karachi",
      value: `Rs ${formatPKR(karachiGold.karat24)}`, unit: "per tola",
      percent: goldComparison.vsYesterday.percent, trend: goldComparison.vsYesterday.trend, sparkline: karachiGold.sparkline, accent: "text-gold-500",
    },
    currencyRates[0] && {
      id: "overview-usd-pkr", icon: Banknote, label: "USD / PKR · Interbank",
      value: formatPKR(currencyRates[0].interbankSell, { decimals: 2 }), unit: "sell rate",
      percent: currencyRates[0].changePercent, trend: currencyRates[0].trend, sparkline: [] as number[], accent: "text-pulse-500",
    },
    fuelPrices[0] && {
      id: "overview-petrol", icon: Fuel, label: "Petrol",
      value: `Rs ${formatPKR(fuelPrices[0].pricePerLiter, { decimals: 2 })}`, unit: "per litre",
      percent: fuelPrices[0].changePercent, trend: fuelPrices[0].trend, sparkline: [] as number[], accent: "text-fall-500",
    },
    cryptoRates[0] && {
      id: "overview-btc", icon: Bitcoin, label: "Bitcoin (BTC)",
      value: `Rs ${(cryptoRates[0].pricePkr / 1_000_000).toFixed(1)}M`, unit: "priced in PKR",
      percent: cryptoRates[0].changePercent, trend: cryptoRates[0].trend, sparkline: cryptoRates[0].sparkline, accent: "text-gold-500",
    },
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  const tickerItems = [
    karachiGold && { label: "Gold 24K (Karachi)", value: `Rs ${formatPKR(karachiGold.karat24)}`, percent: goldComparison.vsYesterday.percent, trend: goldComparison.vsYesterday.trend },
    currencyRates[0] && { label: "USD / PKR", value: formatPKR(currencyRates[0].interbankSell, { decimals: 2 }), percent: currencyRates[0].changePercent, trend: currencyRates[0].trend },
    fuelPrices[0] && { label: "Petrol", value: `Rs ${formatPKR(fuelPrices[0].pricePerLiter, { decimals: 2 })}`, percent: fuelPrices[0].changePercent, trend: fuelPrices[0].trend },
    cryptoRates[0] && { label: "Bitcoin (BTC)", value: `Rs ${(cryptoRates[0].pricePkr / 1_000_000).toFixed(1)}M`, percent: cryptoRates[0].changePercent, trend: cryptoRates[0].trend },
    steelRates[0] && { label: `${steelRates[0].grade} (${steelRates[0].city})`, value: `Rs ${formatPKR(steelRates[0].pricePerTon)} / ton`, percent: steelRates[0].changePercent, trend: steelRates[0].trend },
    fuelPrices[1] && { label: fuelPrices[1].type, value: `Rs ${formatPKR(fuelPrices[1].pricePerLiter, { decimals: 2 })}`, percent: fuelPrices[1].changePercent, trend: fuelPrices[1].trend },
    cementRates[0] && { label: `${cementRates[0].brand} (${cementRates[0].city})`, value: `Rs ${formatPKR(cementRates[0].pricePerBag)} / bag`, percent: cementRates[0].changePercent, trend: cementRates[0].trend },
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  const gbp = currencyRates.find((c) => c.code === "GBP");
  const movers: Mover[] = [
    karachiGold && { category: "Gold" as const, label: `Gold 24K — ${karachiGold.city}`, sublabel: "Per tola", changePercent: goldComparison.vsYesterday.percent, changeAmount: `Rs ${formatPKR(karachiGold.karat24)}`, trend: goldComparison.vsYesterday.trend },
    cryptoRates[0] && { category: "Crypto" as const, label: `${cryptoRates[0].name} (${cryptoRates[0].symbol})`, sublabel: "Priced in PKR", changePercent: cryptoRates[0].changePercent, changeAmount: `Rs ${formatPKR(cryptoRates[0].pricePkr, { decimals: cryptoRates[0].pricePkr < 1000 ? 2 : 0 })}`, trend: cryptoRates[0].trend },
    steelRates[0] && { category: "Steel" as const, label: `${steelRates[0].grade} Saria — ${steelRates[0].city}`, sublabel: "Per ton", changePercent: steelRates[0].changePercent, changeAmount: `Rs ${formatPKR(steelRates[0].pricePerTon)}`, trend: steelRates[0].trend },
    gbp && { category: "Currency" as const, label: "GBP / PKR", sublabel: "Interbank sell", changePercent: gbp.changePercent, changeAmount: `Rs ${formatPKR(gbp.interbankSell, { decimals: 2 })}`, trend: gbp.trend },
    cementRates[0] && { category: "Cement" as const, label: `${cementRates[0].brand} — ${cementRates[0].city}`, sublabel: "Per 50kg bag", changePercent: cementRates[0].changePercent, changeAmount: `Rs ${formatPKR(cementRates[0].pricePerBag)}`, trend: cementRates[0].trend },
    cryptoRates[1] && { category: "Crypto" as const, label: `${cryptoRates[1].name} (${cryptoRates[1].symbol})`, sublabel: "Priced in PKR", changePercent: cryptoRates[1].changePercent, changeAmount: `Rs ${formatPKR(cryptoRates[1].pricePkr, { decimals: cryptoRates[1].pricePkr < 1000 ? 2 : 0 })}`, trend: cryptoRates[1].trend },
  ].filter((x): x is Mover => Boolean(x));

  const { signals, overallScore } = computeMarketSentiment([
    { category: "Gold", changePercent: goldComparison.vsYesterday.percent },
    { category: "Currency", changePercent: currencyRates[0]?.changePercent ?? 0 },
    { category: "Petrol", changePercent: fuelPrices[0]?.changePercent ?? 0 },
    { category: "Crypto", changePercent: cryptoRates[0]?.changePercent ?? 0, volatilityHint: true },
    { category: "Steel", changePercent: steelRates[0]?.changePercent ?? 0 },
  ]);

  const karachiSilver = silverRates.find((r) => r.city === "Karachi") ?? silverRates[0];
  // Home gold/silver cards show the vs-yesterday change (same calendar-day
  // comparison the detail pages use). The stored row's changePercent instead
  // compares against the last DIFFERENT publish, so a rate published days
  // ago keeps showing its old jump (silver showed +4.35% on 6 Dec although
  // it was unchanged vs yesterday). Gold uses the goldComparison fetched
  // above; silver gets the same treatment here.
  const fine999Id = silverPurities.find((p) => p.label === "999 Fine")?.id;
  const silverComparison = silverRates.length
    ? await getComparison(
        "silver_rates", "rate_per_tola",
        { purity_id: fine999Id ?? -1, city_id: karachiId ?? -1, status: "published" },
        karachiSilver.fine999
      )
    : {
        vsYesterday: { amount: 0, percent: 0, trend: "flat" as TrendDirection },
        vsLastWeek: { amount: 0, percent: 0, trend: "flat" as TrendDirection },
        vsLastMonth: { amount: 0, percent: 0, trend: "flat" as TrendDirection },
      };
  const liveHeadline: Record<string, { value: string; trend: TrendDirection; percent: number }> = {
    gold: karachiGold ? { value: formatPKR(karachiGold.karat24), trend: goldComparison.vsYesterday.trend, percent: goldComparison.vsYesterday.percent } : { value: "—", trend: "flat", percent: 0 },
    silver: karachiSilver ? { value: formatPKR(karachiSilver.fine999), trend: silverComparison.vsYesterday.trend, percent: silverComparison.vsYesterday.percent } : { value: "—", trend: "flat", percent: 0 },
    currency: currencyRates[0] ? { value: formatPKR(currencyRates[0].interbankSell, { decimals: 2 }), trend: currencyRates[0].trend, percent: currencyRates[0].changePercent } : { value: "—", trend: "flat", percent: 0 },
    petrol: fuelPrices[0] ? { value: formatPKR(fuelPrices[0].pricePerLiter, { decimals: 2 }), trend: fuelPrices[0].trend, percent: fuelPrices[0].changePercent } : { value: "—", trend: "flat", percent: 0 },
    crypto: cryptoRates[0] ? { value: `${(cryptoRates[0].pricePkr / 1_000_000).toFixed(1)}M`, trend: cryptoRates[0].trend, percent: cryptoRates[0].changePercent } : { value: "—", trend: "flat", percent: 0 },
    "prize-bonds": { value: prizeBondDraws[0]?.date ?? "—", trend: "flat", percent: 0 },
    cement: cementRates[0] ? { value: formatPKR(cementRates[0].pricePerBag), trend: cementRates[0].trend, percent: cementRates[0].changePercent } : { value: "—", trend: "flat", percent: 0 },
    steel: steelRates[0] ? { value: formatPKR(steelRates[0].pricePerTon), trend: steelRates[0].trend, percent: steelRates[0].changePercent } : { value: "—", trend: "flat", percent: 0 },
  };
  const categories: CategoryCard[] = CATEGORY_META.map((meta) => ({
    ...meta,
    headlineValue: liveHeadline[meta.slug]?.value ?? "—",
    trend: liveHeadline[meta.slug]?.trend ?? "flat",
    changePercent: liveHeadline[meta.slug]?.percent ?? 0,
  }));

  const trustSources = activeSources.slice(0, 5).map((s) => ({
    name: s.name,
    role: `Source for ${s.domains.map((d: string) => d.split("_").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")).join(" & ")}`,
  }));

  const socialProofStats = [
    { value: String(goldRates.length), label: "Cities with gold rates" },
    { value: String(currencyRates.length), label: "Currencies tracked" },
    { value: String(cryptoRates.length), label: "Crypto coins tracked" },
    { value: String(activeSources.length), label: "Named data sources" },
  ];

  return (
    <>
      <HeroSection
        lastUpdated={lastUpdated}
        goldKarachi24k={{ ratePerTola: karachiGold?.karat24 ?? 0, weeklyChangePercent: goldComparison.vsLastWeek.percent }}
      />
      <SocialProofBar stats={socialProofStats} />
      <TickerStrip items={tickerItems} />
      <MarketOverview items={overviewItems} />
      <MarketSentimentSection signals={signals} overallScore={overallScore} />
      <GoldSection rates={goldRates} historyByRange={goldHistoryByRange} comparison={goldComparison} />
      <CurrencySection rates={currencyRates} />
      <PetrolSection prices={fuelPrices} />
      <PrizeBondSection draws={prizeBondDraws} />
      <MoversSection movers={movers} />
      <CategoryGrid categories={categories} />
      <TrustSection sources={trustSources} />
      <NewsletterSection />
      <div aria-hidden="true" className="h-11" />
    </>
  );
  } catch (err) {
    console.error("[homepage page error]", err);
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-white">
          We&rsquo;re having trouble loading live rates
        </h1>
        <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
          Please check back in a few minutes. If this keeps happening, our team has been notified.
        </p>
      </div>
    );
  }
}
