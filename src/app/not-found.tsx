import { Button } from "@/components/Button";
import { SiteChrome } from "@/components/SiteChrome";
import { PageTransition } from "@/components/PageTransition";

export default function NotFound() {
  return (
    <SiteChrome>
      <PageTransition>
        <main id="main" className="mx-auto max-w-page px-4 md:px-8">
          <div className="grid max-w-prose gap-6 py-16">
            {/* TODO(Andrew): one of your landscape photos, 3:2 */}
            <div className="grid aspect-[3/2] place-items-center overflow-hidden rounded-md border border-line bg-surface">
              <span className="font-mono text-tag text-ink-muted" aria-hidden="true">
                landscape photo · 3:2
              </span>
            </div>
            <h1 className="m-0 text-h1-mobile opsz-32">This trail doesn&apos;t go anywhere.</h1>
            <p className="m-0 text-ink-muted">
              The page you were looking for doesn&apos;t exist or has moved.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="primary" href="/">
                Back to home
              </Button>
              <Button variant="ghost" href="/projects">
                All projects
              </Button>
            </div>
          </div>
        </main>
      </PageTransition>
    </SiteChrome>
  );
}
