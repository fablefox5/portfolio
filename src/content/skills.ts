export type Category = "lang" | "front" | "back" | "test" | "ai";

export type SkillGroup = { label: string; category: Category; skills: string[] };

/** The single source for skills. Every technology tag on the site is derived from this list. */
export const skillGroups: SkillGroup[] = [
  { label: "Languages", category: "lang", skills: ["TypeScript", "JavaScript", "Python", "SQL"] },
  { label: "Frontend", category: "front", skills: ["React", "Tailwind CSS"] },
  { label: "Backend", category: "back", skills: ["FastAPI", "Supabase"] },
  { label: "Testing", category: "test", skills: ["Playwright"] },
  { label: "AI", category: "ai", skills: ["LLM APIs", "Prompt engineering"] },
];

const byName = new Map(skillGroups.flatMap((g) => g.skills.map((s) => [s, g.category] as const)));

export type Skill = string;

/** The category of a skill, or undefined if it's not in the Skills list (and so never a tag). */
export function categoryOf(skill: Skill): Category | undefined {
  return byName.get(skill);
}

export function isSkill(name: string): boolean {
  return byName.has(name);
}
