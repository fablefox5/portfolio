import { describe, expect, it } from "vitest";
import { formatDay, readingMinutes, slugifyHeading } from "./article-text";

describe("article text helpers", () => {
  it("rounds reading time to whole minutes, at least one", () => {
    expect(readingMinutes("")).toBe(1);
    expect(readingMinutes("word ".repeat(230 * 6))).toBe(6);
    expect(readingMinutes("# Title\n\n![alt](/x.png)\n\nhello")).toBe(1);
  });

  it("makes heading anchors", () => {
    expect(slugifyHeading("Why tags? (Part 2)")).toBe("why-tags-part-2");
    expect(slugifyHeading("Café & tests")).toBe("cafe-tests");
  });

  it("formats article dates", () => {
    expect(formatDay("2026-12-01")).toBe("Dec 1, 2026");
  });
});
