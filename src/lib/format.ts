const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Convert Latin digits to Persian digits. */
export function toFa(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** Format a quantity with Persian numerals (e.g. 2.5 -> ۲٫۵). */
export function formatQuantity(q: number): string {
  const rounded = Math.round(q * 100) / 100;
  return toFa(String(rounded).replace(".", "٫"));
}

/** Human-friendly Persian date, e.g. "امروز"، "دیروز"، "۱۲ مهر". */
export function formatRelativeDate(ts: number): string {
  const now = new Date();
  const date = new Date(ts);
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);

  if (diffDays === 0) return "امروز";
  if (diffDays === 1) return "دیروز";
  if (diffDays > 1 && diffDays < 7) return `${toFa(diffDays)} روز پیش`;

  const formatted = new Intl.DateTimeFormat("fa-IR", {
    day: "numeric",
    month: "long",
  }).format(date);
  return formatted;
}

/** Full date for detail headers, e.g. "۱۲ مهر ۱۴۰۴". */
export function formatFullDate(ts: number): string {
  return new Intl.DateTimeFormat("fa-IR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(ts));
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Parse a quantity input that may use Persian digits. */
export function parseQuantity(raw: string): number | null {
  const normalized = raw
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace("٫", ".")
    .replace(",", ".")
    .trim();
  if (normalized === "") return null;
  const n = Number(normalized);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}
