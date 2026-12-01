import { describe, expect, it } from "vitest";
import { formatMonth, formatRange } from "./dates";

describe("dates", () => {
  it("formats a month", () => {
    expect(formatMonth("2026-10")).toBe("Oct 2026");
  });

  it("formats an open range as Present, with an en dash", () => {
    expect(formatRange("2026-10")).toBe("Oct 2026 – Present");
  });

  it("drops the repeated year within one year", () => {
    expect(formatRange("2026-01", "2026-07")).toBe("Jan – Jul 2026");
  });

  it("keeps both years across years", () => {
    expect(formatRange("2025-11", "2026-02")).toBe("Nov 2025 – Feb 2026");
  });
});
