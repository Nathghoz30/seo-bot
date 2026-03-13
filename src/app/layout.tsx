import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SEOBot - Analysez votre SEO en 30 secondes",
  description:
    "Outil gratuit d'analyse SEO. Entrez votre URL et obtenez un audit complet, un plan d'action personnalisé, des mots-clés pertinents et du contenu optimisé prêt à publier.",
  keywords:
    "SEO, analyse SEO, audit SEO, référencement, mots-clés, optimisation",
  openGraph: {
    title: "SEOBot - Analysez votre SEO en 30 secondes",
    description:
      "Outil gratuit d'analyse SEO avec audit complet, plan d'action et contenu IA.",
    type: "website",
    locale: "fr_FR",
  },
  twitter: {
    card: "summary_large_image",
    title: "SEOBot - Analysez votre SEO en 30 secondes",
    description: "Outil gratuit d'analyse SEO avec audit complet et contenu IA.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script src="https://accounts.google.com/gsi/client" async defer></script>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
