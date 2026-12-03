import { APP_TIMEZONE } from '@/lib/config';

export interface DateRange {
  start: Date;
  end: Date;
}

export interface RevenueDateRanges {
  today: DateRange;
  yesterday: DateRange;
  thisWeek: DateRange;
  lastWeek: DateRange;
}

interface ZonedDateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

const partsFormatterCache = new Map<string, Intl.DateTimeFormat>();
const displayFormatterCache = new Map<string, Intl.DateTimeFormat>();

/**
 * Validates and normalizes an IANA timezone name, falling back to APP_TIMEZONE or Asia/Kolkata.
 */
export function resolveTimeZone(timeZone: string = APP_TIMEZONE): string {
  const candidate = timeZone.trim() || APP_TIMEZONE;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: candidate });
    return candidate;
  } catch {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: APP_TIMEZONE });
      return APP_TIMEZONE;
    } catch {
      return 'Asia/Kolkata';
    }
  }
}

function getPartsFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = partsFormatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    partsFormatterCache.set(timeZone, formatter);
  }
  return formatter;
}

function getDisplayFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = displayFormatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-IN', {
      timeZone,
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    displayFormatterCache.set(timeZone, formatter);
  }
  return formatter;
}

function getZonedDateTimeParts(
  date: Date,
  timeZone: string
): ZonedDateTimeParts {
  const parts = getPartsFormatter(timeZone).formatToParts(date);
  const lookup = new Map<string, number>();

  for (const part of parts) {
    if (part.type !== 'literal') {
      lookup.set(part.type, Number(part.value));
    }
  }

  return {
    year: lookup.get('year') ?? date.getUTCFullYear(),
    month: lookup.get('month') ?? date.getUTCMonth() + 1,
    day: lookup.get('day') ?? date.getUTCDate(),
    hour: lookup.get('hour') ?? 0,
    minute: lookup.get('minute') ?? 0,
    second: lookup.get('second') ?? 0,
  };
}

function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
  const utcSecondsMs = Math.floor(date.getTime() / 1000) * 1000;
  const parts = getZonedDateTimeParts(new Date(utcSecondsMs), timeZone);
  const zonedAsUtcMs = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
    0
  );
  return zonedAsUtcMs - utcSecondsMs;
}

function localMidnightToUtcDate(
  calendarDate: CalendarDate,
  timeZone: string
): Date {
  const targetAsUtcMs = Date.UTC(
    calendarDate.year,
    calendarDate.month - 1,
    calendarDate.day,
    0,
    0,
    0,
    0
  );

  const initialOffsetMs = getTimeZoneOffsetMs(
    new Date(targetAsUtcMs),
    timeZone
  );
  const initialGuessMs = targetAsUtcMs - initialOffsetMs;

  const refinedOffsetMs = getTimeZoneOffsetMs(
    new Date(initialGuessMs),
    timeZone
  );
  return new Date(targetAsUtcMs - refinedOffsetMs);
}

function shiftCalendarDays(
  calendarDate: CalendarDate,
  deltaDays: number
): CalendarDate {
  const shifted = new Date(
    Date.UTC(calendarDate.year, calendarDate.month - 1, calendarDate.day + deltaDays)
  );
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

/**
 * Computes UTC Date boundaries for Today, Yesterday, This Week (Monday start),
 * and Last Week (previous Monday through Sunday) strictly in the configured timezone.
 */
export function getRevenueDateRanges(
  now: Date = new Date(),
  timeZone: string = APP_TIMEZONE
): RevenueDateRanges {
  if (Number.isNaN(now.getTime())) {
    throw new Error('Invalid reference date provided to getRevenueDateRanges.');
  }

  const resolvedTimeZone = resolveTimeZone(timeZone);
  const zonedNow = getZonedDateTimeParts(now, resolvedTimeZone);
  const todayCalendar: CalendarDate = {
    year: zonedNow.year,
    month: zonedNow.month,
    day: zonedNow.day,
  };

  const yesterdayCalendar = shiftCalendarDays(todayCalendar, -1);

  const todayUtcWeekday = new Date(
    Date.UTC(todayCalendar.year, todayCalendar.month - 1, todayCalendar.day)
  ).getUTCDay();
  const daysSinceMonday = (todayUtcWeekday + 6) % 7;

  const thisWeekMonday = shiftCalendarDays(todayCalendar, -daysSinceMonday);
  const lastWeekMonday = shiftCalendarDays(thisWeekMonday, -7);

  const todayStart = localMidnightToUtcDate(todayCalendar, resolvedTimeZone);
  const yesterdayStart = localMidnightToUtcDate(
    yesterdayCalendar,
    resolvedTimeZone
  );
  const thisWeekStart = localMidnightToUtcDate(
    thisWeekMonday,
    resolvedTimeZone
  );
  const lastWeekStart = localMidnightToUtcDate(
    lastWeekMonday,
    resolvedTimeZone
  );
  const endNow = new Date(now.getTime());

  return {
    today: { start: todayStart, end: endNow },
    yesterday: { start: yesterdayStart, end: todayStart },
    thisWeek: { start: thisWeekStart, end: endNow },
    lastWeek: { start: lastWeekStart, end: thisWeekStart },
  };
}

/**
 * Formats a Date or ISO timestamp consistently in the configured application timezone.
 */
export function formatDateTime(
  date: Date | string,
  timeZone: string = APP_TIMEZONE
): string {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return typeof date === 'string' ? date : '';
  }

  const resolvedTimeZone = resolveTimeZone(timeZone);
  return getDisplayFormatter(resolvedTimeZone).format(parsed);
}
