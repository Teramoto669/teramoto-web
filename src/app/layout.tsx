import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rezha Shahidzinda — Portfolio",
  description:
    "Computer Science Student & Modder — Building clean software with Python, Next.js, TypeScript, C#, Kotlin, and Flutter.",
  keywords: [
    "Rezha Shahidzinda",
    "portfolio",
    "developer",
    "Computer Science",
    "Modder",
    "Teramoto669",
  ],
  authors: [{ name: "Rezha Shahidzinda", url: "https://github.com/Teramoto669" }],
  openGraph: {
    title: "Rezha Shahidzinda — Portfolio",
    description:
      "Computer Science Student & Modder — Building clean software from web apps to game mods.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rezha Shahidzinda — Portfolio",
    description:
      "Computer Science Student & Modder — Building clean software from web apps to game mods.",
  },
};

import CustomCursor from "@/components/CustomCursor";
import Particles from "@/components/Particles";
import AudioEdgePulse from "@/components/AudioEdgePulse";
import SpotlightEffect from "@/components/SpotlightEffect";
import { ThemeProvider } from "@/components/ThemeProvider";
import LoadingScreen from "@/components/LoadingScreen";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                let theme = localStorage.getItem('theme');
                if (!theme) theme = 'dark';
                document.documentElement.setAttribute('data-theme', theme);
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          <div id="bg-stage" className="bg-stage" aria-hidden="true" />
          <LoadingScreen />
          <Particles />
          <AudioEdgePulse />
          <CustomCursor />
          <SpotlightEffect />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
