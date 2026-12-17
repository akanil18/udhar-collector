import { InvalidDateError } from "./errors";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;
const SHOP_TIME_ZONE = "Asia/Kolkata";

const indianDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: SHOP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** A day on the calendar (no time, no time zone), written YYYY-MM-DD. */
export class CalendarDate {
  private constructor(readonly value: string) {}

  static parse(raw: string): CalendarDate {
    const match = ISO_DATE.exec(raw.trim());
    if (!match) throw new InvalidDateError();
    const [, year, month, day] = match.map(Number);
    const utc = new Date(Date.UTC(year, month - 1, day));
    if (utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== day) {
      throw new InvalidDateError();
    }
    return new CalendarDate(match[0]);
  }

  /** The current day in India, where the shops are. */
  static today(now: Date): CalendarDate {
    return new CalendarDate(indianDay.format(now));
  }

  addDays(days: number): CalendarDate {
    const next = new Date(this.toUtc().getTime() + days * DAY_MS);
    return new CalendarDate(next.toISOString().slice(0, 10));
  }

  daysSince(earlier: CalendarDate): number {
    return Math.round(
      (this.toUtc().getTime() - earlier.toUtc().getTime()) / DAY_MS,
    );
  }

  isBefore(other: CalendarDate): boolean {
    return this.value < other.value;
  }

  isAfter(other: CalendarDate): boolean {
    return this.value > other.value;
  }

  equals(other: CalendarDate): boolean {
    return this.value === other.value;
  }

  monthKey(): string {
    return this.value.slice(0, 7);
  }

  startOfMonth(): CalendarDate {
    return new CalendarDate(`${this.monthKey()}-01`);
  }

  private toUtc(): Date {
    return new Date(`${this.value}T00:00:00Z`);
  }
}
