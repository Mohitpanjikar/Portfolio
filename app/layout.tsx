import type { Metadata, Viewport } from "next";
import { Kalam, Newsreader, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"] });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"], style: ["italic"], axes: ["opsz"] });
const kalam = Kalam({ variable: "--font-kalam", subsets: ["latin"], weight: ["400", "700"] });

const description =
  "I’m Mohit Panjikar, a software developer in Pune. I work on banking software, AI tooling and application security, and I teach data structures, algorithms and interview prep.";

export const metadata: Metadata = {
  title: "Mohit Panjikar | Software Developer in Pune",
  description,
  openGraph: { type: "profile", title: "Mohit Panjikar | Software Developer in Pune", description: "I build software, and I teach people how it works." },
  twitter: { card: "summary" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

// The site opens in light mode unless the visitor picked dark before.
// Runs before first paint, so a saved theme or plain mode never flashes.
const boot = `(function(){var r=document.documentElement;try{if(localStorage.getItem('theme')==='dark')r.classList.add('dark');if(localStorage.getItem('plain')==='1')r.classList.add('plain')}catch(e){}if(/[?&]plain\\b/.test(location.search))r.classList.add('plain')})()`;

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Mohit Panjikar",
  jobTitle: "Software Developer",
  address: { "@type": "PostalAddress", addressLocality: "Pune", addressCountry: "IN" },
  sameAs: [
    "https://linkedin.com/in/mohitpanjikar/",
    "https://github.com/Mohitpanjikar",
    "https://www.youtube.com/@panjikarmohit",
    "https://www.instagram.com/mohitxdecoded/",
    "https://topmate.io/mohit_panjikar",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${schibsted.variable} ${newsreader.variable} ${kalam.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
