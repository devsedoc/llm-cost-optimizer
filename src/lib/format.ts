/** Always two decimals, so figures line up in a column. Tiny prices keep more digits. */
export function dollars(amount: number): string {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount > 0 && amount < 1 ? 4 : 2,
  });
}

/** 120000000 becomes "120M". */
export function compactNumber(value: number): string {
  return value.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 });
}

/** "2026-12-19" becomes "19 December 2026" in every time zone. */
export function longDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" });
}
