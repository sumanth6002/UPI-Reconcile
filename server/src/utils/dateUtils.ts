/**
 * Normalizes various date string representations to YYYY-MM-DD format.
 */
export function normalizeDate(dateStr: string): { normalized: string; valid: boolean; timestamp: number } {
  if (!dateStr || typeof dateStr !== 'string') {
    return { normalized: '', valid: false, timestamp: 0 };
  }

  const cleaned = dateStr.trim();
  if (!cleaned) {
    return { normalized: '', valid: false, timestamp: 0 };
  }

  // Check standard ISO / YYYY-MM-DD
  const isoMatch = cleaned.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10);
    const day = parseInt(isoMatch[3], 10);
    if (isValidDateParts(year, month, day)) {
      const formatted = formatDate(year, month, day);
      return { normalized: formatted, valid: true, timestamp: new Date(formatted).getTime() };
    }
  }

  // Check DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = cleaned.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (dmyMatch) {
    const p1 = parseInt(dmyMatch[1], 10);
    const p2 = parseInt(dmyMatch[2], 10);
    const year = parseInt(dmyMatch[3], 10);

    // If first part > 12, it must be day
    if (p1 > 12 && p2 <= 12) {
      if (isValidDateParts(year, p2, p1)) {
        const formatted = formatDate(year, p2, p1);
        return { normalized: formatted, valid: true, timestamp: new Date(formatted).getTime() };
      }
    } else if (p2 > 12 && p1 <= 12) {
      // MM/DD/YYYY
      if (isValidDateParts(year, p1, p2)) {
        const formatted = formatDate(year, p1, p2);
        return { normalized: formatted, valid: true, timestamp: new Date(formatted).getTime() };
      }
    } else {
      // Default assume DD/MM/YYYY for Indian/UPI formats
      if (isValidDateParts(year, p2, p1)) {
        const formatted = formatDate(year, p2, p1);
        return { normalized: formatted, valid: true, timestamp: new Date(formatted).getTime() };
      }
    }
  }

  // Fallback to JS Date parsing
  const parsed = new Date(cleaned);
  if (!isNaN(parsed.getTime())) {
    const year = parsed.getUTCFullYear();
    const month = parsed.getUTCMonth() + 1;
    const day = parsed.getUTCDate();
    const formatted = formatDate(year, month, day);
    return { normalized: formatted, valid: true, timestamp: new Date(formatted).getTime() };
  }

  return { normalized: cleaned, valid: false, timestamp: 0 };
}

function isValidDateParts(year: number, month: number, day: number): boolean {
  if (year < 1970 || year > 2100) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  return true;
}

function formatDate(year: number, month: number, day: number): string {
  const m = month.toString().padStart(2, '0');
  const d = day.toString().padStart(2, '0');
  return `${year}-${m}-${d}`;
}

/**
 * Calculates date difference in days between two YYYY-MM-DD dates.
 */
export function getDayDifference(date1: string, date2: string): number {
  const d1 = normalizeDate(date1);
  const d2 = normalizeDate(date2);
  if (!d1.valid || !d2.valid) return Infinity;

  const msDiff = Math.abs(d1.timestamp - d2.timestamp);
  return Math.round(msDiff / (1000 * 60 * 60 * 24));
}
