import type { Skill } from "./skills";

export type ProjectType = "Web app" | "Game" | "Tool" | "Testing";

export type Project = {
  slug: string;
  year: number;
  title: string;
  type: ProjectType;
  /** The full stack, shown as plain text in the archive. */
  builtWith: string[];
  repoUrl?: string;
  demoUrl?: string;
  /** Present on the 3–4 projects featured on the home page. */
  featured?: {
    /** One resume-style line, 70 characters at most. */
    description: string;
    /** Up to three, only names from the Skills list. */
    tags: Skill[];
    image?: { src: string; alt: string };
  };
};

/**
 * Newest first. Projects without a repoUrl have no public repository yet
 * (TODO: add the links once those repositories are public).
 */
export const projects: Project[] = [
  {
    slug: "qa-automation-suite",
    year: 2026,
    title: "QA Automation Suite",
    type: "Testing",
    builtWith: ["Playwright", "TypeScript"],
    repoUrl: "https://github.com/fablefox5/Shopping-QA-Suite",
    featured: {
      description: "Wrote end-to-end tests for sign-up and login; caught validation bugs.",
      tags: ["Playwright", "TypeScript"],
    },
  },
  {
    slug: "game-analysis-site",
    year: 2026,
    title: "Game Analysis Site",
    type: "Web app",
    builtWith: ["React", "TypeScript", "Supabase"],
    featured: {
      description: "Built Riot Games API stats and graphs with Google sign-in and favorites.",
      tags: ["React", "TypeScript", "Supabase"],
    },
  },
  {
    slug: "stusim",
    year: 2025,
    title: "StuSim",
    type: "Web app",
    builtWith: ["React", "TypeScript", "LLM APIs"],
    featured: {
      description: "Built LLM-powered student personas for tutors and TAs to practice on.",
      tags: ["LLM APIs", "Prompt engineering"],
    },
  },
  {
    slug: "attributes-game",
    year: 2025,
    title: "Attributes Game",
    type: "Game",
    builtWith: ["React", "JavaScript", "Tailwind CSS"],
    featured: {
      description: "Built a drag-and-drop card game backed by a custom graph structure.",
      tags: ["React", "JavaScript", "Tailwind CSS"],
    },
  },
  {
    slug: "solaris",
    year: 2025,
    title: "Solaris",
    type: "Game",
    builtWith: ["Phaser", "JavaScript"],
    repoUrl: "https://github.com/fablefox5/Solaris-Phaser-Game",
  },
  {
    slug: "recipe-emission-footprint-tracker",
    year: 2024,
    title: "Recipe Emission Footprint Tracker",
    type: "Web app",
    builtWith: ["Django", "Python"],
  },
  {
    slug: "airbnb-database-trend-visualizer",
    year: 2024,
    title: "AirBnB Database Trend Visualizer",
    type: "Web app",
    builtWith: ["Dash", "SQL"],
  },
  {
    slug: "maya-crate-generation-tool",
    year: 2023,
    title: "Maya Crate Generation Tool",
    type: "Tool",
    builtWith: ["Python", "PySide2"],
    repoUrl: "https://github.com/fablefox5/Maya-Crate-Generator",
  },
  {
    slug: "global-game-jam-2023",
    year: 2023,
    title: "Global Game Jam 2023",
    type: "Game",
    // TODO: confirm the stack (the repository is mostly ShaderLab, so likely Unity).
    builtWith: [],
    repoUrl: "https://github.com/fablefox5/GlobalGameJam2023",
  },
  {
    slug: "sudoku",
    year: 2023,
    title: "Sudoku",
    type: "Game",
    builtWith: ["Python", "pygame"],
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export const projectTypes: ProjectType[] = ["Web app", "Game", "Tool", "Testing"];
