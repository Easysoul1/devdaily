import type { Metadata } from "next";
import { DynaPuff, JetBrains_Mono, Rubik_Maps, Petit_Formal_Script } from "next/font/google";
import "./globals.css";

const dynaPuff = DynaPuff({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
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

const petitFormalScript = Petit_Formal_Script({
  subsets: ["latin"],
  variable: "--font-accent",
  display: "swap",
  weight: "400",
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
      className={`${dynaPuff.variable} ${jetbrainsMono.variable} ${rubikMaps.variable} ${petitFormalScript.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
