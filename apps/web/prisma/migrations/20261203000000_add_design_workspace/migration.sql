-- AlterTable: shareable designs and measured rooms
ALTER TABLE "Space" ADD COLUMN "shareToken" TEXT NOT NULL DEFAULT gen_random_uuid()::text;
ALTER TABLE "Space" ADD COLUMN "widthM" DOUBLE PRECISION;
ALTER TABLE "Space" ADD COLUMN "lengthM" DOUBLE PRECISION;
CREATE UNIQUE INDEX "Space_shareToken_key" ON "Space"("shareToken");

-- AlterTable: approval and preserved furniture on items
ALTER TABLE "ScenarioItem" ADD COLUMN "preserved" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "ScenarioItem" ADD COLUMN "approved" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable: rendered design previews
CREATE TABLE "ScenarioRender" (
    "id" TEXT NOT NULL,
    "scenarioId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ScenarioRender_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ScenarioRender_scenarioId_createdAt_idx" ON "ScenarioRender"("scenarioId", "createdAt");
ALTER TABLE "ScenarioRender" ADD CONSTRAINT "ScenarioRender_scenarioId_fkey"
    FOREIGN KEY ("scenarioId") REFERENCES "Scenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: supplier quote requests
CREATE TABLE "SupplierQuote" (
    "id" TEXT NOT NULL,
    "spaceId" TEXT NOT NULL,
    "vendor" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "note" TEXT,
    "status" TEXT NOT NULL DEFAULT 'requested',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SupplierQuote_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "SupplierQuote_spaceId_createdAt_idx" ON "SupplierQuote"("spaceId", "createdAt");
ALTER TABLE "SupplierQuote" ADD CONSTRAINT "SupplierQuote_spaceId_fkey"
    FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable: catalogue data for procurement and layout checks
ALTER TABLE "Product" ADD COLUMN "stockCity" TEXT;
ALTER TABLE "Product" ADD COLUMN "priceUpdatedAt" TIMESTAMP(3);
ALTER TABLE "Product" ADD COLUMN "styles" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "Product" ADD COLUMN "widthCm" INTEGER;
ALTER TABLE "Product" ADD COLUMN "depthCm" INTEGER;
