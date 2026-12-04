import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Inter, Noto_Serif_Malayalam } from "next/font/google";
import "./globals.css";

// Fonts are downloaded at build time and self-hosted by next/font (SIL Open Font License).
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["400", "600", "700"] });
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
// Malayalam story text (loaded only when Malayalam glyphs are rendered: unicode-range subsetting)
const notoMl = Noto_Serif_Malayalam({ variable: "--font-ml", subsets: ["malayalam"], weight: ["400", "600"], display: "swap", preload: false });

export const metadata: Metadata = {
  title: "Follow the Star – A Living Bethlehem Experience",
  description:
    "An unforgettable journey through the story of the first Christmas. Explore an illustrated ancient Bethlehem, discover the Nativity story, play gentle puzzles and add your Christmas wish to a shared sky of stars.",
  applicationName: "Follow the Star",
  openGraph: {
    title: "Follow the Star – A Living Bethlehem Experience",
    description: "An unforgettable journey through the story of the first Christmas.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b1433",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cinzel.variable} ${cormorant.variable} ${inter.variable} ${notoMl.variable}`}>
      <body>{children}</body>
    </html>
  );
}
