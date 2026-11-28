import { Inter_Tight, Unbounded } from "next/font/google";
import "./globals.css";

const font = Inter_Tight({ subsets: ["latin"], variable: "--f" });
const display = Unbounded({ subsets: ["latin"], weight: ["500", "700"], variable: "--fd" });

export const metadata = {
  title: "Abdullah Afzal, System Design Engineer / Architect and Team Lead",
  description: "System design engineer, architect and team lead building fleet telematics, ERP, mobile and AI platforms.",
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
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
