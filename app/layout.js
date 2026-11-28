import { Inter_Tight, Unbounded } from "next/font/google";
import "./globals.css";
import { SITE } from "./site";
import data from "../data/portfolio.json";

const font = Inter_Tight({ subsets: ["latin"], variable: "--f" });
const display = Unbounded({ subsets: ["latin"], weight: ["500", "700"], variable: "--fd" });

const TITLE = "Abdullah Afzal, System Design Engineer / Architect and Team Lead";
const DESC = "System design engineer, architect and team lead in Karachi building fleet telematics, ERP, mobile and AI platforms with ASP.NET Core, Next.js and Flutter.";

export const metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESC,
  keywords: ["Abdullah Afzal", "system design engineer", "software architect", "team lead", "ERP", "fleet telematics", "ASP.NET Core", "Next.js", "Flutter", "Karachi", "Pakistan"],
  authors: [{ name: "Abdullah Afzal", url: SITE }],
  creator: "Abdullah Afzal",
  alternates: { canonical: "/" },
  openGraph: { type: "profile", url: "/", siteName: "Abdullah Afzal", title: TITLE, description: DESC, locale: "en_US", firstName: "Abdullah", lastName: "Afzal", images: [{ url: "/og.png", width: 1200, height: 630, alt: TITLE }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/og.png"] },
  robots: { index: true, follow: true },
};

// Tells search engines who this page is about (shown in knowledge panels and rich results).
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Abdullah Afzal",
  url: SITE,
  jobTitle: "System Design Engineer / Architect",
  email: `mailto:${data.contact.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
  sameAs: ["https://github.com/afzalabdullah", data.contact.linkedinLink].filter(Boolean),
  knowsAbout: data.stack.flatMap((l) => l.items),
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0d0d" },
  ],
};

// Runs before paint: dark by default, or the visitor's saved choice, so the other theme never flashes.
const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||"dark"}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${font.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
