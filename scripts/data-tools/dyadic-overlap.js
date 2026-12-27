// Negative control for linkage. A shared year never establishes event identity.
export function overlapStatus(prior, years, start, end) {
  if (!prior || !years) return "check-id";
  if (!Number.isInteger(start) || !Number.isInteger(end) || end<start || start>2025 || end<1946) return "outside-or-unknown";
  return [...years].some(year=>year>=start && year<=end) ? "ambiguous-overlap" : "no-active-year";
}
