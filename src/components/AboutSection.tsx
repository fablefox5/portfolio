import Image from "next/image";

type Photo = { src: string; alt: string; caption: string };

export type AboutContent = {
  headshot?: { src: string; alt: string };
  line: string;
  bio: string;
  offTheClock: string;
  photos: (Photo | null)[];
};

function Placeholder({ label }: { label: string }) {
  return (
    <span className="font-mono text-tag text-ink-muted" aria-hidden="true">
      {label}
    </span>
  );
}

/** Headshot, your one line, a short bio, an "Off the clock" line and up to three of your photos. */
export function AboutSection({ content }: { content: AboutContent }) {
  return (
    <div className="grid max-w-page gap-6">
      <div className="flex items-center gap-4">
        <div className="relative grid size-20 flex-none place-items-center overflow-hidden rounded-lg border border-line bg-surface md:size-24">
          {content.headshot ? (
            <Image
              src={content.headshot.src}
              alt={content.headshot.alt}
              fill
              sizes="96px"
              className="object-cover"
            />
          ) : (
            <Placeholder label="headshot" />
          )}
        </div>
        <h2 id="about-title" className="m-0 text-h2-mobile opsz-28 md:text-h2">
          About
        </h2>
      </div>
      <div className="grid max-w-prose gap-4">
        <p className="m-0 text-h3 text-ink">{content.line}</p>
        <p className="m-0">{content.bio}</p>
        <div>
          <h3 className="m-0 mb-1 text-body-sm font-semibold">Off the clock</h3>
          <p className="m-0 text-ink-muted">{content.offTheClock}</p>
        </div>
      </div>
      <ul
        aria-label="Photos I've taken"
        className="m-0 grid max-w-panel list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3"
      >
        {content.photos.slice(0, 3).map((photo, i) => (
          <li key={photo?.src ?? i} className={i === 2 ? "max-sm:hidden" : undefined}>
            <figure className="m-0 grid gap-2">
              <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-md border border-line bg-surface">
                {photo ? (
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 480px) 33vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <Placeholder label="your photo · 4:5" />
                )}
              </div>
              <figcaption className="text-caption text-ink-muted">
                {photo?.caption ?? "Place, year"}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
