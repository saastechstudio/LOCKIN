/**
 * LOCKIN — le mouvement (/mouvement). Source unique des textes, villes,
 * piliers et chiffres affichés par l'expérience immersive.
 */

/** Adhésion ouverte au réseau. */
export const JOIN_HREF = "/sign-up";
export const MEMBERSHIP_PRICE_EUR = 50;

export type Hub = {
  name: string;
  country: string;
  region: "France" | "Europe" | "Asie" | "Amériques";
  lat: number;
  lon: number;
};

/** Ordre = ordre d'allumage sur le globe (Paris d'abord). */
export const HUBS: Hub[] = [
  { name: "Paris", country: "France", region: "France", lat: 48.86, lon: 2.35 },
  { name: "Lyon", country: "France", region: "France", lat: 45.76, lon: 4.84 },
  { name: "Bordeaux", country: "France", region: "France", lat: 44.84, lon: -0.58 },
  { name: "Marseille", country: "France", region: "France", lat: 43.3, lon: 5.37 },
  { name: "Toulouse", country: "France", region: "France", lat: 43.6, lon: 1.44 },
  { name: "Lille", country: "France", region: "France", lat: 50.63, lon: 3.06 },
  { name: "Nantes", country: "France", region: "France", lat: 47.22, lon: -1.55 },
  { name: "Rennes", country: "France", region: "France", lat: 48.11, lon: -1.68 },
  { name: "Nice", country: "France", region: "France", lat: 43.7, lon: 7.27 },
  { name: "Bruxelles", country: "Belgique", region: "Europe", lat: 50.85, lon: 4.35 },
  { name: "Genève", country: "Suisse", region: "Europe", lat: 46.2, lon: 6.14 },
  { name: "Londres", country: "Royaume-Uni", region: "Europe", lat: 51.51, lon: -0.13 },
  { name: "Bangkok", country: "Thaïlande", region: "Asie", lat: 13.76, lon: 100.5 },
  { name: "Bali", country: "Indonésie", region: "Asie", lat: -8.65, lon: 115.22 },
  { name: "New York", country: "États-Unis", region: "Amériques", lat: 40.71, lon: -74.01 },
  { name: "Miami", country: "États-Unis", region: "Amériques", lat: 25.76, lon: -80.19 },
  { name: "Los Angeles", country: "États-Unis", region: "Amériques", lat: 34.05, lon: -118.24 },
];

export const HUB_REGIONS = ["France", "Europe", "Asie", "Amériques"] as const;

/**
 * Chiffres publics, sourcés. À relire avant mise en ligne : on ne publie
 * aucun chiffre qu'on ne peut pas citer.
 */
export const STATS = [
  {
    value: "1 sur 6",
    label: "personnes dans le monde souffre de solitude.",
    source: "OMS, Commission sur le lien social, 2025",
  },
  {
    value: "1 sur 2",
    label: "bonnes résolutions est abandonnée en moins de six mois.",
    source: "Norcross, Mrykalo & Blagys, Journal of Clinical Psychology, 2002",
  },
] as const;

export const CONTAGION_STAT = {
  value: "+57 %",
  label:
    "Quand un ami proche prend du poids, ton propre risque augmente de 57 %. Les habitudes se propagent dans les réseaux humains, les bonnes comme les mauvaises.",
  source: "Christakis & Fowler, New England Journal of Medicine, 2007",
} as const;

/** Bruit du quotidien, mis en scène dans la section « Le problème ». */
export const NOISE = [
  { app: "Feed", text: "32 nouvelles publications pour toi" },
  { app: "Messages", text: "Tu as 47 messages non lus" },
  { app: "Vidéo", text: "Encore une vidéo motivation ?" },
  { app: "Webinaire", text: "Deviens millionnaire en 30 jours" },
  { app: "Thread", text: "Les 10 habitudes des milliardaires" },
  { app: "Rappel", text: "Lundi, tu commences. Vraiment." },
  { app: "Notification", text: "Quelqu'un a aimé ta story" },
  { app: "Pub", text: "Formation offerte — places limitées" },
  { app: "Groupe", text: "312 personnes discutent en ce moment" },
  { app: "Alerte", text: "Tu n'as pas ouvert l'app depuis 3 jours" },
] as const;

export const PILLARS = [
  {
    id: "plateforme",
    index: "01",
    name: "LOCKIN",
    kicker: "La plateforme",
    lead: "Le cœur du réseau. Là où les rencontres deviennent des trajectoires.",
    items: [
      "Communauté mondiale",
      "IA intégrée",
      "Mise en relation intelligente",
      "Podcasts",
      "Masterclass",
      "Groupes locaux",
      "Événements",
    ],
  },
  {
    id: "trip",
    index: "02",
    name: "LOCKIN TRIP",
    kicker: "Expériences immersives de 10 jours",
    lead: "Dix jours loin du bruit. Tu repars avec un cap, une méthode et des gens pour la vie.",
    destinations: ["Thaïlande", "Bali", "Vietnam", "Malaisie"],
    items: ["Health", "Focus", "Business", "Freedom", "Discipline"],
  },
  {
    id: "invest",
    index: "03",
    name: "LOCKIN INVEST CLUB",
    kicker: "Apprendre à bâtir, ensemble",
    lead: "Un espace d'apprentissage collectif. Personne ne vend rien : on partage ce qu'on a vécu.",
    items: [
      "Investissement",
      "Business",
      "Création de patrimoine",
      "Partage d'expérience",
      "Croissance collective",
    ],
  },
] as const;

/**
 * TÉMOIGNAGES ILLUSTRATIFS — à remplacer par de vrais témoignages de membres,
 * publiés avec leur accord. Tant que `illustrative` vaut true, la section
 * l'indique au visiteur.
 */
export const TESTIMONIALS_ARE_ILLUSTRATIVE = true;
export const TESTIMONIALS = [
  { name: "Inès", city: "Lyon", tag: "Associés", quote: "J'ai rencontré mon associé à un événement local. Six mois plus tard, on lançait notre boîte." },
  { name: "Karim", city: "Bangkok", tag: "LOCKIN TRIP", quote: "Dix jours qui ont remis de l'ordre dans ma vie. Je suis rentré avec un plan, et dix amis." },
  { name: "Camille", city: "Bruxelles", tag: "Amis", quote: "Je venais d'arriver, je ne connaissais personne. Le hub est devenu ma deuxième famille." },
  { name: "Yanis", city: "Montréal → Miami", tag: "Mentor", quote: "J'ai trouvé quelqu'un qui avait fait exactement ce que je voulais faire. Il m'a fait gagner deux ans." },
  { name: "Léa", city: "Bordeaux", tag: "Discipline", quote: "Seule, je lâchais au bout de trois semaines. Avec mon groupe, ça fait un an que je tiens." },
  { name: "Thomas", city: "Genève", tag: "Invest Club", quote: "J'ai enfin compris l'investissement, sans gourou et sans promesse. Juste des gens qui partagent." },
  { name: "Sarah", city: "Londres", tag: "Entreprise créée", quote: "Trois membres, trois pays, une idée. Notre projet est né dans un fil de discussion LOCKIN." },
  { name: "Mehdi", city: "Marseille", tag: "Amis", quote: "Je cherchais des contacts. J'ai trouvé des amis qui me tirent vers le haut." },
] as const;

export const YEAR_ROWS = [
  { cadence: "Tous les mois", title: "Événement local", detail: "Dans ta ville, avec ton hub.", kind: "monthly" },
  { cadence: "Toute l'année", title: "Podcasts · Conférences · Masterclass", detail: "Apprendre de ceux qui l'ont fait.", kind: "continuous" },
  { cadence: "10 fois par an", title: "LOCKIN TRIP", detail: "Dix jours qui changent une trajectoire.", kind: "trips" },
  { cadence: "1 fois par an", title: "LOCKIN SUMMIT", detail: "Le grand rassemblement mondial.", kind: "summit" },
] as const;

export const VALUES = ["Bienveillance", "Action", "Entraide", "Ambition", "Transmission", "Responsabilisation"] as const;
