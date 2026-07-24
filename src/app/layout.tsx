import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://devdaily.app"),
  title: {
    default: "DevDaily — Ship one concept a day",
    template: "%s · DevDaily",
  },
  description:
    "DevDaily hands you one carefully chosen engineering concept every day. Read it in ten minutes, keep your streak, and compound. Frontend, backend, DevOps, and system design.",
  keywords: [
    "software engineering",
    "daily learning",
    "coding practice",
    "system design",
    "interview prep",
    "developer growth",
  ],
  authors: [{ name: "DevDaily" }],
  openGraph: {
    title: "DevDaily — Ship one concept a day",
    description:
      "One concept a day. Read it in ten minutes, keep your streak, compound over a year.",
    type: "website",
    siteName: "DevDaily",
  },
  twitter: {
    card: "summary_large_image",
    title: "DevDaily — Ship one concept a day",
    description: "One concept a day. Read it in ten minutes, keep your streak.",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0B0D",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${GeistSans.variable} ${GeistMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col font-sans antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
