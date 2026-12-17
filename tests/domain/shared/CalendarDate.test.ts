import { describe, expect, it } from "vitest";
import { CalendarDate } from "@/domain/shared/CalendarDate";
import { InvalidDateError } from "@/domain/shared/errors";

describe("CalendarDate", () => {
  it("parses an ISO date", () => {
    expect(CalendarDate.parse("2030-02-28").value).toBe("2030-02-28");
  });

  it.each(["", "2030-2-28", "2030-02-30", "2029-02-29", "28-02-2030", "abc"])(
    "rejects %j",
    (raw) => {
      expect(() => CalendarDate.parse(raw)).toThrow(InvalidDateError);
    },
  );

  it("uses the Indian calendar day for 'today'", () => {
    const lateEveningUtc = new Date("2030-01-31T20:00:00Z");
    expect(CalendarDate.today(lateEveningUtc).value).toBe("2030-02-01");
  });

  it("compares and moves by days", () => {
    const day = CalendarDate.parse("2030-02-27");
    expect(day.addDays(2).value).toBe("2030-03-01");
    expect(day.addDays(-27).value).toBe("2030-01-31");
    expect(day.isBefore(CalendarDate.parse("2030-02-28"))).toBe(true);
    expect(day.isAfter(CalendarDate.parse("2030-02-28"))).toBe(false);
    expect(day.equals(CalendarDate.parse("2030-02-27"))).toBe(true);
  });

  it("knows its month and the days between two dates", () => {
    const day = CalendarDate.parse("2030-02-27");
    expect(day.monthKey()).toBe("2030-02");
    expect(day.startOfMonth().value).toBe("2030-02-01");
    expect(CalendarDate.parse("2030-03-01").daysSince(day)).toBe(2);
  });
});
