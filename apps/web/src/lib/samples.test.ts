import { describe, expect, it } from "vitest";
import {
  AUDIENCES,
  SAMPLE_SPECS,
  buildSample,
  buildSampleSummaries,
  getSampleSpec,
  isSampleAudience,
  sampleFormHref,
  samplesForAudience,
  type SampleAudience,
} from "./samples";

describe("samples library", () => {
  it("defines exactly ten samples with unique slugs", () => {
    expect(SAMPLE_SPECS).toHaveLength(10);
    const slugs = SAMPLE_SPECS.map((spec) => spec.slug);
    expect(new Set(slugs).size).toBe(10);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("covers every audience and exposes a filter href for each", () => {
    const audiences: SampleAudience[] = ["architect", "builder", "consumer"];
    for (const audience of audiences) {
      expect(AUDIENCES[audience].href).toBe(`/samples?audience=${audience}`);
      expect(samplesForAudience(audience).length).toBeGreaterThanOrEqual(3);
    }
    for (const audience of audiences) {
      expect(samplesForAudience(audience).every((spec) => spec.audience.includes(audience))).toBe(true);
    }
  });

  it("validates audience query values", () => {
    expect(isSampleAudience("architect")).toBe(true);
    expect(isSampleAudience("builder")).toBe(true);
    expect(isSampleAudience("consumer")).toBe(true);
    expect(isSampleAudience("unknown")).toBe(false);
    expect(isSampleAudience(undefined)).toBe(false);
  });

  it("gives every sample realistic brief fields", () => {
    for (const spec of SAMPLE_SPECS) {
      expect(spec.title.length).toBeGreaterThan(4);
      expect(spec.summary.length).toBeGreaterThan(10);
      expect(spec.areaSqm).toBeGreaterThan(0);
      expect(spec.widthM).toBeGreaterThan(0);
      expect(spec.lengthM).toBeGreaterThan(0);
      expect(spec.widthM * spec.lengthM).toBeGreaterThanOrEqual(spec.areaSqm * 0.9);
      expect(spec.audience.length).toBeGreaterThan(0);
      expect(spec.instruction.length).toBeGreaterThan(0);
    }
  });

  it("produces ten complete decision outputs from the real engine", async () => {
    const summaries = await buildSampleSummaries();
    expect(summaries).toHaveLength(10);

    const statuses = new Set<string>();
    const reasons = new Set<string>();

    for (const { spec, sample } of summaries) {
      expect(sample.tiers).toHaveLength(3);
      expect(sample.tiers.map((tier) => tier.tier)).toEqual(["ECONOMIC", "STANDARD", "PREMIUM"]);
      for (const tier of sample.tiers) {
        expect(tier.totalToman).toBeGreaterThan(0);
        expect(tier.totalToman).toBeGreaterThanOrEqual(tier.goodsToman);
      }
      expect(sample.tiers[0].totalToman).toBeLessThan(sample.tiers[2].totalToman);

      expect(sample.planSvg).toContain("<svg");
      expect(sample.planSvg).toMatch(/viewBox=/);
      expect(sample.planSvg).toContain(spec.roomType);

      expect(sample.recommended.tier).toBe(sample.recommendedTier);
      expect(sample.recommendationText.length).toBeGreaterThan(8);
      expect(sample.breakdown.totalToman).toBeGreaterThan(0);
      expect(sample.items.length).toBeGreaterThan(0);
      expect(sample.decisions.length).toBeGreaterThanOrEqual(5);
      for (const decision of sample.decisions) {
        expect(decision.title.length).toBeGreaterThan(0);
        expect(decision.detail.length).toBeGreaterThan(0);
      }

      expect(sample.audiences.every((key) => spec.audience.includes(key))).toBe(true);
      const purchaseItems = sample.items.filter((item) => !item.preserved);
      expect(sample.procurement.lineCount).toBe(purchaseItems.length);
      expect(sample.procurementGroups.every((group) => group.lines.length > 0)).toBe(true);
      expect(
        sample.procurementGroups.flatMap((group) => group.lines).every((line) => line.lineTotalToman > 0)
      ).toBe(true);
      expect(sample.procurement.vendorCount).toBeGreaterThanOrEqual(0);
      expect(sample.breakdown.totalToman).toBe(
        sample.breakdown.goodsToman +
          sample.breakdown.deliveryToman +
          sample.breakdown.installationToman +
          sample.breakdown.contingencyToman
      );

      statuses.add(sample.layoutStatus);
      reasons.add(sample.recommendationReason);
    }

    // دادهٔ نمونه باید هر سه وضعیت چیدمان و هر سه دلیل پیشنهاد را پوشش دهد.
    expect(statuses.has("fits") || statuses.has("tight") || statuses.has("overflow")).toBe(true);
    expect(reasons.has("within_budget") || reasons.has("cheapest_over_budget") || reasons.has("balanced")).toBe(true);
    expect([...reasons].sort()).toEqual(["balanced", "cheapest_over_budget", "within_budget"]);
    expect(statuses).toEqual(new Set(["fits", "tight", "overflow"]));
    expect(summaries.some(({ sample }) => sample.recommendedTier === "PREMIUM")).toBe(true);
  });

  it("keeps preserved mustKeep items out of purchase cost", async () => {
    const spec = getSampleSpec("old-house-yazd");
    expect(spec).toBeDefined();
    const sample = await buildSample(spec!);
    const preserved = sample.items.filter((item) => item.preserved);
    expect(preserved.length).toBeGreaterThanOrEqual(2);
    for (const item of preserved) {
      expect(item.priceToman).toBe(0);
    }
  });

  it("marks a sample over budget when the budget is below the cheapest tier", async () => {
    const spec = getSampleSpec("kids-room-karaj");
    expect(spec).toBeDefined();
    const sample = await buildSample(spec!);
    expect(sample.fit.status).toBe("over");
    expect(sample.recommendationReason).toBe("cheapest_over_budget");
    expect(sample.recommendedTier).toBe("ECONOMIC");
  });

  it("links detail slugs and prefill forms that point to valid routes", () => {
    for (const spec of SAMPLE_SPECS) {
      const detail = `/samples/${spec.slug}`;
      expect(detail.startsWith("/samples/")).toBe(true);
      const href = sampleFormHref(spec);
      expect(href.startsWith("/?")).toBe(true);
      expect(href.endsWith("#new")).toBe(true);
      const query = new URLSearchParams(href.slice(2, href.indexOf("#")));
      expect(query.get("room")).toBe(spec.roomType);
      expect(query.get("area")).toBe(String(spec.areaSqm));
      expect(query.get("style")).toBe(spec.style);
      expect(query.get("title")).toContain(spec.title);
      if (spec.budgetMaxToman) expect(query.get("budget")).toBe(String(spec.budgetMaxToman));
    }
  });
});
