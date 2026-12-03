import type { CatalogProduct } from "@/lib/types";

/** نگاشت محصول Prisma به قرارداد دامنه؛ nullهای دیتابیس به undefined تبدیل می‌شوند. */
export function toCatalogProduct(product: {
  id: string;
  name: string;
  category: string;
  tier: CatalogProduct["tier"];
  priceToman: number;
  vendor: string | null;
  imageUrl: string | null;
  sourceUrl: string | null;
  stockCity?: string | null;
  priceUpdatedAt?: Date | null;
  styles?: string[];
  widthCm?: number | null;
  depthCm?: number | null;
  availability?: string | null;
  leadTimeDays?: number | null;
}): CatalogProduct {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    tier: product.tier,
    priceToman: product.priceToman,
    vendor: product.vendor ?? undefined,
    imageUrl: product.imageUrl ?? undefined,
    sourceUrl: product.sourceUrl ?? undefined,
    stockCity: product.stockCity ?? undefined,
    priceUpdatedAt: product.priceUpdatedAt?.toISOString(),
    styles: product.styles ?? [],
    widthCm: product.widthCm ?? undefined,
    depthCm: product.depthCm ?? undefined,
    availability:
      product.availability === "in_stock" || product.availability === "order"
        ? product.availability
        : undefined,
    leadTimeDays: product.leadTimeDays ?? undefined,
  };
}
