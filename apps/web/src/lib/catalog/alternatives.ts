import type { CatalogProduct, ProductAlternative } from "@/lib/types";

/**
 * جایگزین‌های هم‌دسته برای یک کالا، نزدیک‌ترین قیمت اول.
 * جایگزینی دسته را تغییر نمی‌دهد تا سناریو از نظر طراحی معتبر بماند.
 */
export function findAlternatives(
  product: CatalogProduct,
  catalog: CatalogProduct[],
  limit = 2
): ProductAlternative[] {
  return catalog
    .filter(
      (candidate) =>
        candidate.category === product.category && candidate.id !== product.id
    )
    .map((candidate) => ({
      product: candidate,
      priceDeltaToman: candidate.priceToman - product.priceToman,
    }))
    .sort(
      (a, b) =>
        Math.abs(a.priceDeltaToman) - Math.abs(b.priceDeltaToman) ||
        a.priceDeltaToman - b.priceDeltaToman
    )
    .slice(0, limit);
}
