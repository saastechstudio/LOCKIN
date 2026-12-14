import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif } from "next/font/google";

import { MovementScroll } from "@/components/movement/scroll";

/** Display et texte : Geist, net et futuriste. Accents émotionnels : Instrument Serif italique. */
const geist = Geist({ variable: "--font-geist", subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const title = "LOCKIN — Le premier réseau francophone mondial dédié à la progression";
const description =
  "Tu n'as pas besoin de plus d'informations. Tu as besoin du bon environnement. LOCKIN réunit les francophones ambitieux du monde entier : hubs locaux, LOCKIN TRIP, Invest Club, IA et mise en relation. 50 € par an.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/mouvement" },
  keywords: [
    "LOCKIN",
    "réseau francophone",
    "communauté",
    "développement personnel",
    "entrepreneuriat",
    "progression",
    "LOCKIN TRIP",
    "networking",
  ],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "/mouvement",
    siteName: "LOCKIN",
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "LOCKIN",
  description,
  slogan: "Tu n'as pas besoin de plus d'informations. Tu as besoin du bon environnement.",
  areaServed: [
    "Paris", "Bordeaux", "Lyon", "Marseille", "Toulouse", "Lille", "Nantes", "Rennes", "Nice",
    "Bruxelles", "Genève", "Londres", "Bangkok", "Bali", "Miami", "New York", "Los Angeles",
  ],
  knowsLanguage: "fr",
};

export default function MovementLayout({ children }: LayoutProps<"/mouvement">) {
  return (
    <div className={`${geist.variable} ${instrument.variable} mv flex-1`}>
      <script
        type="application/ld+json"
        // Données structurées statiques, écrites ici : aucune entrée utilisateur.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MovementScroll />
      {children}
    </div>
  );
}
