import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ConsoleGreeting } from "@/components/ConsoleGreeting";
import { DotGrid } from "@/components/DotGrid";
import { GlowField } from "@/components/GlowField";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { ThemeProvider } from "@/components/ThemeProvider";
import { site } from "@/content/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} · ${site.role}`, template: `%s · ${site.name}` },
  description: site.lede,
  openGraph: {
    type: "website",
    title: site.name,
    description: `${site.role} · ${site.location}`,
    siteName: site.name,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#161311" },
    { media: "(prefers-color-scheme: light)", color: "#faf6f0" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Lets CSS hide content for the reveal only once JavaScript is running. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <ThemeProvider>
          <a
            href="#main"
            className="absolute -top-25 left-4 z-(--z-menu) rounded-md bg-accent px-4 py-2 text-label text-on-accent no-underline focus:top-2 focus:text-on-accent"
          >
            Skip to content
          </a>
          <div className="relative min-h-screen overflow-x-clip">
            <DotGrid position="top" />
            <GlowField />
            <SiteHeader />
            <div className="relative z-1">{children}</div>
            <div className="relative z-1">
              <Footer />
            </div>
            <DotGrid position="bottom" />
          </div>
          <ConsoleGreeting />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
