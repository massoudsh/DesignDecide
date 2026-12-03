import { afterEach, describe, expect, it, vi } from "vitest";
import { analyzeSpacePhoto, heuristicAnalysis } from "./vision";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("vision analysis", () => {
  it("returns a heuristic analysis without an API key", async () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    const analysis = await analyzeSpacePhoto("/x.jpg", "اتاق خواب", 18);
    expect(analysis).toMatchObject({ roomType: "اتاق خواب", estimatedAreaSqm: 18, source: "heuristic" });
  });

  it("warns when the area is unknown", () => {
    expect(heuristicAnalysis("پذیرایی").issues[0]).toContain("مساحت");
  });

  it("parses a model response and marks the source", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test-key");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: JSON.stringify({ roomType: "پذیرایی", lightingCondition: "high", existingItems: ["مبل"], issues: ["نور کم"] }) } }] }),
    }));
    const analysis = await analyzeSpacePhoto("/x.jpg", "پذیرایی");
    expect(analysis).toMatchObject({ roomType: "پذیرایی", lightingCondition: "high", existingItems: ["مبل"], source: "vision" });
  });

  it("falls back to heuristic when the model call fails", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test-key");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network")));
    const analysis = await analyzeSpacePhoto("/x.jpg", "پذیرایی", 20);
    expect(analysis.source).toBe("heuristic");
  });
});
