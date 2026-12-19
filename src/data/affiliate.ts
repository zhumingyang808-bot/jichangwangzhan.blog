import { ALL_BRANDS, getBrandBySlug } from './brands';

export const AFFILIATE_REL = 'sponsored nofollow noopener noreferrer' as const;
export const AFFILIATE_TARGET = '_blank' as const;

export interface AffiliateEntry {
  brandId: string;
  brandSlug: string;
  brandName: string;
  url: string;
  couponCode: string;
}

export const AFFILIATE_REGISTRY: AffiliateEntry[] = ALL_BRANDS.map((b) => ({
  brandId: b.id,
  brandSlug: b.slug,
  brandName: b.name,
  url: b.affiliateUrl,
  couponCode: b.couponCode,
}));

export function getAffiliateHref(slug: string): string {
  const brand = getBrandBySlug(slug);
  if (!brand) {
    throw new Error(`Unknown brand slug for affiliate link: ${slug}`);
  }
  return brand.affiliateUrl;
}
