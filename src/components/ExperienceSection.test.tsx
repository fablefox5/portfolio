import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { education, work } from "@/content/experience";
import { ExperienceSection } from "./ExperienceSection";

describe("ExperienceSection", () => {
  it("shows Work by default and keeps Education in the HTML", () => {
    render(<ExperienceSection work={work} education={education} />);
    expect(screen.getByRole("tab", { name: "Work" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/Associate Software Engineer/)).toBeVisible();
    // Rendered but hidden, so search engines and print still see it.
    expect(screen.getByText(/University of Florida/, { selector: "h3" })).toBeInTheDocument();
  });

  it("switches with the keyboard", async () => {
    const user = userEvent.setup();
    render(<ExperienceSection work={work} education={education} />);
    await user.click(screen.getByRole("tab", { name: "Work" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Education" })).toHaveAttribute("aria-selected", "true");
  });

  it("uses h3 for rows so headings don't skip a level", () => {
    render(<ExperienceSection work={work} education={education} />);
    expect(screen.queryAllByRole("heading", { level: 4, hidden: true })).toHaveLength(0);
  });
});
