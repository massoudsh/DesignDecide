// نوع‌های مشترک دامنه — مطابق با prisma/schema.prisma
// این فایل قرارداد بین لایه AI، کاتالوگ و API است.

export type BudgetTier = "ECONOMIC" | "STANDARD" | "PREMIUM";

export type SpaceUsage =
  | "FAMILY_HOME"
  | "RENTAL_UNIT"
  | "SHORT_STAY"
  | "SMALL_SPACE"
  | "OFFICE";

export interface SpacePhotoAnalysis {
  roomType: string;
  estimatedAreaSqm?: number;
  lightingCondition: "low" | "medium" | "high";
  existingItems: string[];
  issues: string[]; // مشکلات تشخیص‌داده‌شده (نور کم، شلوغی، چیدمان ضعیف و ...)
}

export interface TastePreference {
  styleTags: string[];
  budgetTier: BudgetTier;
  budgetMaxToman?: number;
  mustKeep: string[];
  notes?: string;
}

export interface CatalogProduct {
  id: string;
  name: string;
  category: string;
  tier: BudgetTier;
  priceToman: number;
  vendor?: string;
  imageUrl?: string;
  sourceUrl?: string;
  availability?: "in_stock" | "order";
  leadTimeDays?: number;
}

export interface ScenarioItem {
  category: string;
  label: string;
  quantity: number;
  product?: CatalogProduct;
  notes?: string;
}

export interface DesignScenario {
  tier: BudgetTier;
  title: string;
  description: string;
  items: ScenarioItem[];
  estimatedCostToman: number;
}

// تفکیک هزینه — «کالا» همان estimatedCostToman است و بقیه هزینه‌های اجرایی‌اند.
export interface CostBreakdown {
  goodsToman: number;
  deliveryToman: number;
  installationToman: number;
  contingencyToman: number;
  totalToman: number;
}

export type BudgetFitStatus = "unknown" | "within" | "over";

export interface BudgetFit {
  status: BudgetFitStatus;
  budgetMaxToman?: number;
  remainingToman?: number;
  overByToman?: number;
}

export interface ProductAlternative {
  product: CatalogProduct;
  priceDeltaToman: number;
}

export interface ScenarioComparisonRow {
  category: string;
  pricesToman: Partial<Record<BudgetTier, number>>;
}

export interface ScenarioComparison {
  rows: ScenarioComparisonRow[];
  totalsToman: Partial<Record<BudgetTier, number>>;
  recommendedTier: BudgetTier;
  recommendationReason: "within_budget" | "cheapest_over_budget" | "balanced";
}

export interface ProcurementLine {
  vendor: string;
  category: string;
  productName: string;
  quantity: number;
  unitPriceToman: number;
  lineTotalToman: number;
  leadTimeDays?: number;
  availability?: CatalogProduct["availability"];
}

export interface ProcurementGroup {
  vendor: string;
  lines: ProcurementLine[];
  subtotalToman: number;
}

export interface ScenarioGenerationInput {
  roomType: string;
  usage: SpaceUsage;
  areaSqm?: number;
  photoAnalyses: SpacePhotoAnalysis[];
  preference: TastePreference;
}
