export type Job = {
  title: string;
  org: string;
  via?: string;
  /** ISO month, e.g. "2026-10" */
  start: string;
  /** ISO month; omitted means "Present" */
  end?: string;
  location?: string;
  workStyle?: string;
  points: string[];
};

export type Degree = {
  degree: string;
  school: string;
  /** ISO month of graduation */
  end: string;
  honors?: string;
};

/** Newest first. */
export const work: Job[] = [
  {
    title: "Associate Software Engineer",
    org: "Citi",
    via: "Collabera",
    start: "2026-10",
    location: "Tampa, FL",
    workStyle: "Hybrid",
    points: ["Develop and test software using AI-assisted development tools."],
  },
  {
    title: "AI Trainer",
    org: "DataAnnotation",
    start: "2026-01",
    end: "2026-07",
    points: [
      "Revised faulty AI responses to complex computer science and general prompts.",
      "Designed system instructions and prompts to test model effectiveness across multiple metrics.",
      "Reviewed other trainers' revisions for correctness against prompts and instructions.",
    ],
  },
];

/** Newest first. */
export const education: Degree[] = [
  {
    degree: "B.S. Computer Science",
    school: "University of Florida",
    end: "2025-12",
    honors: "Cum laude · 3.95 GPA",
  },
  {
    degree: "A.A.",
    school: "Pasco-Hernando State College",
    end: "2022-12",
    honors: "Summa cum laude · 4.0 GPA",
  },
];
