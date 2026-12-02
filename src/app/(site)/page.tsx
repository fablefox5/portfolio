import { ArrowUpRight } from "lucide-react";
import { AboutSection } from "@/components/AboutSection";
import { Button } from "@/components/Button";
import { CopyEmail } from "@/components/CopyEmail";
import { ExperienceSection } from "@/components/ExperienceSection";
import { Hero } from "@/components/Hero";
import { Icon } from "@/components/Icon";
import { LatestWriting } from "@/components/LatestWriting";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";
import { SectionHeader } from "@/components/SectionHeader";
import { Skills } from "@/components/Skills";
import { about } from "@/content/about";
import { education, work } from "@/content/experience";
import { featuredProjects } from "@/content/projects";
import { site } from "@/content/site";
import { PageTransition } from "@/components/PageTransition";

const section = "py-16 md:py-24";
/** Sections after the first are divided by a hairline. */
const divided = `${section} border-t border-line`;

export default function Home() {
  return (
    <PageTransition>
      <main id="main" className="mx-auto max-w-page px-4 md:px-8">
        <Hero />

        <Reveal as="section" id="experience" aria-labelledby="experience-title" className={section}>
          <SectionHeader id="experience-title" title="Experience" />
          <ExperienceSection work={work} education={education} />
        </Reveal>

        <Reveal as="section" id="projects" aria-labelledby="projects-title" className={divided}>
          <SectionHeader
            id="projects-title"
            title="Projects"
            action={
              <Button variant="ghost" href="/projects">
                All projects
                <Icon icon={ArrowUpRight} className="nudge-arrow" />
              </Button>
            }
          />
          <div data-stagger="" className="grid auto-rows-fr grid-cols-1 gap-6 lg:grid-cols-2">
            {featuredProjects.map((p) => (
              <ProjectCard key={p.slug} project={p as Parameters<typeof ProjectCard>[0]["project"]} />
            ))}
          </div>
        </Reveal>

        {site.showLatestWriting && <LatestWriting className={divided} />}

        <Reveal as="section" id="skills" aria-labelledby="skills-title" className={divided}>
          <SectionHeader id="skills-title" title="Skills" />
          <Skills />
        </Reveal>

        <Reveal as="section" id="about" aria-labelledby="about-title" className={divided}>
          <AboutSection content={about} />
        </Reveal>

        <Reveal as="section" id="contact" aria-labelledby="contact-title" className={divided}>
          <SectionHeader id="contact-title" title="Contact" />
          <CopyEmail email={site.email} />
        </Reveal>
      </main>
    </PageTransition>
  );
}
