import { describe, expect, test } from "bun:test";
import { getLocalDate, getWeekRange } from "./dates";

describe("getLocalDate", () => {
  test("uses the Sao Paulo timezone", () => {
    const date = new Date("2026-11-29T01:00:00Z");

    expect(getLocalDate(date)).toBe("2026-11-28");
  });

  test("changes the day at local midnight", () => {
    const date = new Date("2026-11-29T03:00:00Z");

    expect(getLocalDate(date)).toBe("2026-11-29");
  });
});

describe("getWeekRange", () => {
  test("returns Sunday through Saturday", () => {
    const date = new Date("2026-11-28T15:00:00Z");

    expect(getWeekRange(date)).toEqual({
      today: "2026-11-28",
      start: "2026-11-22",
      end: "2026-11-28",
    });
  });

  test("starts a new week on Sunday", () => {
    const date = new Date("2026-11-29T15:00:00Z");

    expect(getWeekRange(date)).toEqual({
      today: "2026-11-29",
      start: "2026-11-29",
      end: "2026-12-05",
    });
  });

  test("handles year boundaries", () => {
    const date = new Date("2026-01-01T15:00:00Z");

    expect(getWeekRange(date)).toEqual({
      today: "2026-01-01",
      start: "2025-12-28",
      end: "2026-01-03",
    });
  });
});
