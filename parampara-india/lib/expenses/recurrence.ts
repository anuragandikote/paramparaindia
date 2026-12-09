import { RecurrenceInterval } from "@prisma/client";

/**
 * Returns YYYY-MM-DD in Asia/Kolkata business timezone.
 */
export function getKolkataToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * Advances a YYYY-MM-DD date string by the specified recurrence interval.
 */
export function advanceDueDate(
  dateStr: string,
  frequency: RecurrenceInterval,
  customIntervalDays?: number | null
): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));

  switch (frequency) {
    case "DAILY":
      dt.setUTCDate(dt.getUTCDate() + 1);
      break;
    case "WEEKLY":
      dt.setUTCDate(dt.getUTCDate() + 7);
      break;
    case "MONTHLY":
      dt.setUTCMonth(dt.getUTCMonth() + 1);
      break;
    case "QUARTERLY":
      dt.setUTCMonth(dt.getUTCMonth() + 3);
      break;
    case "YEARLY":
      dt.setUTCFullYear(dt.getUTCFullYear() + 1);
      break;
    case "CUSTOM":
      dt.setUTCDate(dt.getUTCDate() + Math.max(1, customIntervalDays || 1));
      break;
    default:
      dt.setUTCMonth(dt.getUTCMonth() + 1);
      break;
  }

  return dt.toISOString().slice(0, 10);
}
