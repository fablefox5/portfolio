import { describe, expect, it } from "vitest";
import { featuredProjects, projects } from "./projects";
import { categoryOf, isSkill, skillGroups } from "./skills";

describe("content rules from the design system", () => {
  it("lists each skill in exactly one category", () => {
    const all = skillGroups.flatMap((g) => g.skills);
    expect(new Set(all).size).toBe(all.length);
    expect(categoryOf("Playwright")).toBe("test");
    expect(categoryOf("Phaser")).toBeUndefined();
  });

  it("keeps Skills to five rows and twelve skills at most", () => {
    expect(skillGroups.length).toBeLessThanOrEqual(5);
    expect(skillGroups.flatMap((g) => g.skills).length).toBeLessThanOrEqual(12);
  });

  it("features three or four projects", () => {
    expect(featuredProjects.length).toBeGreaterThanOrEqual(3);
    expect(featuredProjects.length).toBeLessThanOrEqual(4);
  });

  it.each(featuredProjects.map((p) => [p.title, p] as const))(
    "%s: tags come from Skills, three at most; description fits",
    (_, p) => {
      expect(p.featured!.tags.length).toBeLessThanOrEqual(3);
      for (const t of p.featured!.tags) expect(isSkill(t)).toBe(true);
      expect(p.featured!.description.length).toBeLessThanOrEqual(75);
    },
  );

  it("lists projects newest first", () => {
    const years = projects.map((p) => p.year);
    expect(years).toEqual([...years].sort((a, b) => b - a));
  });
});
