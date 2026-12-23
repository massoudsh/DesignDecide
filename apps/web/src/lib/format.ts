/** قالب‌بندی اعداد و مبلغ برای رابط فارسی؛ همه‌جا ارقام فارسی و جداکنندهٔ هزارگان. */
export function faNumber(value: number): string {
  return Math.round(value).toLocaleString("fa-IR");
}

export function faDecimal(value: number, digits = 1): string {
  return value.toLocaleString("fa-IR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

/** مبلغ بدون واحد، برای جدول‌هایی که ستون یا برچسب «تومان» دارند. */
export function faToman(value: number): string {
  return faNumber(value);
}

/** مبلغ با واحد تومان برای متن‌های روایی. */
export function faTomanWithUnit(value: number): string {
  return `${faNumber(value)} تومان`;
}

/** میلیون تومان برای خلاصه‌های خوانا (مثلاً ۵۰٫۷ میلیون تومان). */
export function faMillionToman(value: number): string {
  const millions = value / 1_000_000;
  const rounded = Math.round(millions * 10) / 10;
  return `${faDecimal(rounded)} میلیون تومان`;
}

/** تبدیل ارقام لاتین متن موتور به ارقام فارسی برای نمایش یکدست. */
export function toPersianDigits(text: string): string {
  return text.replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}
