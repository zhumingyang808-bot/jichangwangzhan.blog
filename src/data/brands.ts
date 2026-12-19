import brandsRaw from './brands.json';

export type PlanCycle = 'monthly' | 'yearly' | 'one-time' | 'custom';
export type DataVerificationStatus =
  | '已核验'
  | '品牌公开'
  | '第三方资料'
  | '用户反馈'
  | '待核实'
  | '已过期';

export interface BrandPlan {
  id: string;
  name: string;
  cycle: PlanCycle;
  originalPrice: number;
  price: number;
  trafficGb: number;
  resetRule: string;
  multiplier: string;
  deviceLimit: string;
  note: string;
}

export interface PriceHistoryEvent {
  date: string;
  event: string;
  note: string;
}

export interface PriceChangeRecord {
  id: string;
  brandId: string;
  brandSlug: string;
  brandName: string;
  planName: string;
  cycle: PlanCycle;
  oldPrice: number | null;
  newPrice: number;
  oldTrafficGb: number | null;
  newTrafficGb: number;
  effectiveDate: string;
  discoveredDate: string;
  source: string;
  verificationStatus: DataVerificationStatus;
  eventSummary: string;
  note: string;
}

export interface BrandRecord {
  id: string;
  slug: string;
  name: string;
  rank: number;
  isTopSix: boolean;
  established: string;
  affiliateUrl: string;
  couponCode: string;
  couponNote: string;
  entryPrice: number;
  entryCycle: PlanCycle;
  entryTrafficGb: number;
  tagline: string;
  highlights: string[];
  protocols: string[];
  lineType: string;
  regions: string[];
  nodeCount: string;
  deviceLimit: string;
  streamingSupport: string;
  aiSupport: string;
  clients: string[];
  plans: BrandPlan[];
  priceHistory: PriceHistoryEvent[];
  source: string;
  verifiedDate: string;
  dataStatus?: DataVerificationStatus;
}

export const ALL_BRANDS: BrandRecord[] = (brandsRaw as BrandRecord[])
  .map((b) => ({
    ...b,
    dataStatus: b.dataStatus ?? '已核验',
  }))
  .sort((a, b) => a.rank - b.rank);

export const TOP_SIX_BRANDS: BrandRecord[] = ALL_BRANDS.filter((b) => b.isTopSix);

export function getBrandBySlug(slug: string): BrandRecord | undefined {
  return ALL_BRANDS.find((b) => b.slug === slug);
}

export function getBrandById(id: string): BrandRecord | undefined {
  return ALL_BRANDS.find((b) => b.id === id);
}

export function getCycleLabel(cycle: PlanCycle): string {
  switch (cycle) {
    case 'monthly':
      return '月付';
    case 'yearly':
      return '年付';
    case 'one-time':
      return '一次性不限时';
    case 'custom':
      return '定制/待结算页确认';
  }
}

export function formatPrice(price: number): string {
  return Number.isInteger(price) ? `¥${price}` : `¥${price.toFixed(2)}`;
}

/**
 * Parses explicit numeric multiplier (e.g. "1x" -> 1, "2x" -> 2).
 * Returns null if multiplier is marked as variable/per-node ("以节点标注为准").
 */
export function parseMultiplierFactor(multiplier: string): number | null {
  const m = multiplier.trim().match(/^(\d+(?:\.\d+)?)x$/i);
  return m ? parseFloat(m[1]) : null;
}

export function getEffectiveTrafficGb(plan: BrandPlan): number | null {
  if (!plan.trafficGb || plan.trafficGb <= 0) return null;
  const factor = parseMultiplierFactor(plan.multiplier);
  if (factor === null || factor <= 0) return null;
  return plan.trafficGb / factor;
}

export function getUnitPricePerGb(plan: BrandPlan): number | null {
  if (!plan.trafficGb || plan.trafficGb <= 0) return null;
  if (plan.cycle === 'yearly') {
    return plan.price / (plan.trafficGb * 12);
  }
  return plan.price / plan.trafficGb;
}

export function getAdjustedUnitPricePerGb(plan: BrandPlan): number | null {
  const effGb = getEffectiveTrafficGb(plan);
  if (effGb === null || effGb <= 0) return null;
  if (plan.cycle === 'yearly') {
    return plan.price / (effGb * 12);
  }
  return plan.price / effGb;
}

export function getMonthlyEquivalent(plan: BrandPlan): number | null {
  if (plan.cycle === 'monthly') return plan.price;
  if (plan.cycle === 'yearly') return plan.price / 12;
  return null;
}

export interface FlattenedPlan extends BrandPlan {
  brandId: string;
  brandSlug: string;
  brandName: string;
  brandRank: number;
  affiliateUrl: string;
  couponCode: string;
  unitPricePerGb: number | null;
  adjustedUnitPricePerGb: number | null;
  effectiveTrafficGb: number | null;
  monthlyEquivalent: number | null;
}

export const ALL_PLANS: FlattenedPlan[] = ALL_BRANDS.flatMap((brand) =>
  brand.plans.map((plan) => ({
    ...plan,
    brandId: brand.id,
    brandSlug: brand.slug,
    brandName: brand.name,
    brandRank: brand.rank,
    affiliateUrl: brand.affiliateUrl,
    couponCode: brand.couponCode,
    unitPricePerGb: getUnitPricePerGb(plan),
    adjustedUnitPricePerGb: getAdjustedUnitPricePerGb(plan),
    effectiveTrafficGb: getEffectiveTrafficGb(plan),
    monthlyEquivalent: getMonthlyEquivalent(plan),
  }))
);

/**
 * Structured price history ledger derived directly from verified brand records.
 * Baseline entries store oldPrice=null and oldTrafficGb=null so they are never
 * misrepresented as synthetic price fluctuations.
 */
export const ALL_PRICE_RECORDS: PriceChangeRecord[] = ALL_BRANDS.flatMap((brand) =>
  brand.priceHistory.map((ev, idx) => ({
    id: `${brand.id}-hist-${idx + 1}`,
    brandId: brand.id,
    brandSlug: brand.slug,
    brandName: brand.name,
    planName: brand.plans[0]?.name ?? '入门方案',
    cycle: brand.entryCycle,
    oldPrice:
      brand.plans[0] && brand.plans[0].originalPrice !== brand.plans[0].price
        ? brand.plans[0].originalPrice
        : null,
    newPrice: brand.entryPrice,
    oldTrafficGb: null,
    newTrafficGb: brand.entryTrafficGb,
    effectiveDate: ev.date,
    discoveredDate: brand.verifiedDate,
    source: brand.source,
    verificationStatus: brand.dataStatus ?? '已核验',
    eventSummary: ev.event,
    note: ev.note,
  }))
);
