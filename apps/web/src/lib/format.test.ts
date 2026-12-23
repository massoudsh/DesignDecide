import { describe, expect, it } from "vitest";
import {
  faDecimal,
  faMillionToman,
  faNumber,
  faTomanWithUnit,
  toPersianDigits,
} from "./format";

describe("Persian formatting", () => {
  it("formats numbers with Persian digits and thousand separators", () => {
    const text = faNumber(50_661_000);
    expect(text).toMatch(/[۰-۹]/);
    expect(text).not.toMatch(/[0-9]/);
    expect(text).toBe((50_661_000).toLocaleString("fa-IR"));
  });

  it("formats millions and toman with units", () => {
    expect(faMillionToman(50_661_000)).toContain("میلیون تومان");
    expect(faMillionToman(50_661_000)).toContain("۵۰");
    expect(faTomanWithUnit(20_000_000)).toContain("تومان");
    expect(faDecimal(12.34, 1)).toContain("۱۲");
  });

  it("converts ASCII digits in engine messages", () => {
    expect(toPersianDigits("تعداد به 3 تغییر کرد")).toBe("تعداد به ۳ تغییر کرد");
    expect(toPersianDigits("بدون رقم")).toBe("بدون رقم");
  });
});
