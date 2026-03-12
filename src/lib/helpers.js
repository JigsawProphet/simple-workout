/**
 * Parse a rep range string like "6–8" into { low, high }.
 * Returns null for non-standard ranges like "20–40s".
 */
export function parseRepRange(repRange) {
  const match = repRange.match(/^(\d+)[–-](\d+)$/);
  if (!match) return null;
  return { low: parseInt(match[1], 10), high: parseInt(match[2], 10) };
}

/**
 * Determine progression hint based on last session's sets.
 * Returns a string hint or null.
 */
export function getProgressionHint(lastSets, repRange) {
  const range = parseRepRange(repRange);
  if (!range || !lastSets || lastSets.length === 0) return null;

  const allHitTop = lastSets.every((s) => s.reps >= range.high);
  const allHitBottom = lastSets.every(
    (s) => s.reps <= range.low && s.reps > 0
  );

  if (allHitTop) return "\u{1F4AA} Add weight today";
  if (allHitBottom) return "\u{1F4C8} Push for more reps";
  return null;
}

/**
 * Format a date string for display.
 */
export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateShort(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
