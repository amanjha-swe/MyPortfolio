// Only accept the calendar-year heading, never a rolling total or a daily cell.
export function contributionCount(html: string, year: number) {
  const heading = html.match(/\b([\d,]+)\s+contributions?\s+in\s+(\d{4})\b/i);
  if (!heading || Number(heading[2]) !== year) return null;
  const count = Number(heading[1].replaceAll(",", ""));
  return Number.isSafeInteger(count) ? count : null;
}
