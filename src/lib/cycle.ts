/**
 * Billing cycle utilities.
 *
 * cycle_start_day: the day of the month the salary/cycle begins (1–28).
 * A value of 1 means standard calendar months.
 * A value of 15 means the cycle runs from the 15th to the 14th of the next month.
 */

/** Format a Date as YYYY-MM-DD using local time (avoids UTC shift). */
function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

export interface CycleRange {
  start: string;
  end: string;
  label: string;
}

/**
 * Returns the cycle range for the current period, or offset by N periods.
 * offset=0  → current cycle
 * offset=-1 → previous cycle
 * offset=-5 → 5 cycles ago
 */
export function getCycleRange(
  cycleStartDay: number,
  offset: number = 0,
): CycleRange {
  const day = Math.max(1, Math.min(28, cycleStartDay));
  const now = new Date();
  const currentDay = now.getDate();

  let baseMonth: number;
  let baseYear: number;

  if (day === 1) {
    baseMonth = now.getMonth() + offset;
    baseYear = now.getFullYear();
  } else if (currentDay >= day) {
    baseMonth = now.getMonth() + offset;
    baseYear = now.getFullYear();
  } else {
    baseMonth = now.getMonth() - 1 + offset;
    baseYear = now.getFullYear();
  }

  const start = new Date(baseYear, baseMonth, day);
  const end = new Date(baseYear, baseMonth + 1, day - 1);

  const label = start.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return {
    start: toDateStr(start),
    end: toDateStr(end),
    label,
  };
}

/**
 * Returns a budget-key string for the current cycle (used for budgets.month).
 * Always the first of the cycle's starting calendar month so it stays
 * compatible with the existing DB schema.
 */
export function getCycleBudgetMonth(
  cycleStartDay: number,
  offset: number = 0,
): string {
  const { start } = getCycleRange(cycleStartDay, offset);
  // start is already YYYY-MM-DD in local time; extract year-month
  return start.slice(0, 7) + "-01";
}

/**
 * Human-readable label for the cycle period, e.g. "Feb 15 – Mar 14".
 */
export function getCycleLabel(cycleStartDay: number, offset: number = 0): string {
  const { start, end } = getCycleRange(cycleStartDay, offset);
  // Append T00:00:00 so JS parses as local time, not UTC
  const s = new Date(start + "T00:00:00");
  const e = new Date(end + "T00:00:00");
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${fmt(s)} – ${fmt(e)}`;
}
