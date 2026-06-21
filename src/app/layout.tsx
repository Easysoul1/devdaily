import type { Metadata } from "next";
import { Outfit, JetBrains_Mono, Rubik_Maps } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const rubikMaps = Rubik_Maps({
  subsets: ["latin"],
  variable: "--font-display",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DevDaily — Become a better engineer in 10 minutes a day",
  description:
    "DevDaily delivers one carefully selected concept every day based on your learning path. Master software engineering through daily 5-15 minute lessons.",
  keywords: ["software engineering", "daily learning", "coding", "programming", "interview prep"],
  openGraph: {
    title: "DevDaily — Daily Software Engineering Lessons",
    description: "One concept a day. Become a better engineer in just 10 minutes.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${jetbrainsMono.variable} ${rubikMaps.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
