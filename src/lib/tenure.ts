const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "Apr 2026" → months since year 0; a bare "2021" counts from January. Returns null for anything else. */
function toMonthIndex(part: string, now: Date) {
  const text = part.trim().toLowerCase();
  if (text === "present" || text === "now") return now.getFullYear() * 12 + now.getMonth();
  const match = text.match(/^(?:([a-z]{3})[a-z]*\s+)?(\d{4})$/);
  if (!match) return null;
  const month = match[1] ? months.indexOf(match[1]) : 0;
  if (month < 0) return null;
  return Number(match[2]) * 12 + month;
}

/**
 * How long a period lasted, in words: "Apr 2026 – Present" → "8 months", "2021 – 2025" → "4 years".
 * Accepts an en dash, em dash or hyphen between the ends. Returns null when the period can't be read.
 */
export function tenure(period: string, now = new Date()): string | null {
  const [start, end] = period.split(/\s*[–—-]\s*/);
  if (!start || !end) return null;
  const from = toMonthIndex(start, now);
  const to = toMonthIndex(end, now);
  if (from === null || to === null || to < from) return null;
  const total = to - from;
  const years = Math.floor(total / 12);
  const rest = total % 12;
  if (total === 0) return "Under a month";
  const y = years ? `${years} ${years === 1 ? "year" : "years"}` : "";
  const m = rest ? `${rest} ${rest === 1 ? "month" : "months"}` : "";
  return [y, m].filter(Boolean).join(" ");
}
