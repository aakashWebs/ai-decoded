import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { SiteShell } from "@/components/SiteShell";
import { terms } from "@/data/terms";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AI Decoded — Visual AI Terms for Software Engineers",
    template: "%s | AI Decoded",
  },
  description:
    `Clear explanations, three visual SVG diagrams per concept, code snippets, and quick quizzes across ${terms.length} core AI engineering terms.`,
  icons: {
    icon: "/favicon.svg",
  },
};

const themeScript = `(function(){try{var t=localStorage.getItem('ai-decoded:theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
