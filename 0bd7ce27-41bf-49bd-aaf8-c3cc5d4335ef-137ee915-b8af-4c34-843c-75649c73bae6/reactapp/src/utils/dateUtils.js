/**
 * Centralized Date & Time Formatter Utilities
 * Handles ISO strings, local date strings, timestamp numbers, and Spring Boot Jackson LocalDateTime arrays [year, month, day, hour, min, sec]
 */

export const parseDate = (val) => {
  if (!val) return null;

  // Handle Jackson array serialization [2026, 8, 24, 15, 29, 26]
  if (Array.isArray(val)) {
    const [year, month, day, hour = 0, min = 0, sec = 0] = val;
    return new Date(year, month - 1, day, hour, min, sec);
  }

  // Handle numerical timestamp
  if (typeof val === 'number') {
    return new Date(val);
  }

  // Handle string
  if (typeof val === 'string') {
    // If it's pure numbers in string
    if (/^\d+$/.test(val)) {
      return new Date(Number(val));
    }
    // Standard ISO parse
    let parsed = new Date(val);
    if (!isNaN(parsed.getTime())) {
      return parsed;
    }
    // Replace space with T if needed: "2026-08-24 15:29:26" -> "2026-08-24T15:29:26"
    parsed = new Date(val.replace(' ', 'T'));
    if (!isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  if (val instanceof Date && !isNaN(val.getTime())) {
    return val;
  }

  return null;
};

export const formatTime = (val, fallback = '') => {
  const d = parseDate(val);
  if (!d) return fallback;
  try {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return fallback;
  }
};

export const formatDateTime = (val, fallback = 'Just now') => {
  const d = parseDate(val);
  if (!d) return fallback;
  try {
    return d.toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return fallback;
  }
};

export const formatRelativeTime = (val, fallback = 'Just now') => {
  const d = parseDate(val);
  if (!d) return fallback;

  try {
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);

    if (diffSec < 45) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return fallback;
  }
};

const dateUtils = {
  parseDate,
  formatTime,
  formatDateTime,
  formatRelativeTime
};

export default dateUtils;
