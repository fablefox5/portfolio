import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { ProjectArchive } from "@/components/ProjectArchive";
import { projects } from "@/content/projects";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "All projects",
  description: "Every project, newest first: web apps, games, tools and test suites.",
};

export default function ProjectsPage() {
  return (
    <PageTransition>
      <main id="main" className="mx-auto max-w-page px-4 md:px-8">
        <section aria-labelledby="all-title" className="pt-12 pb-16">
          <Button variant="ghost" href="/" className="-ml-3">
            <Icon icon={ArrowLeft} />
            Home
          </Button>
          <h1 id="all-title" className="mt-4 mb-6 text-h1-mobile opsz-32 md:text-h1">
            All projects
          </h1>
          <ProjectArchive projects={projects} />
        </section>
      </main>
    </PageTransition>
  );
}
