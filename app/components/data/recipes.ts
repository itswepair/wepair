// app/components/data/recipes.ts

// ---------------------------
// Types
// ---------------------------
export type Section =
  | "kids"        // Recettes pour enfants
  | "français"    // Recettes françaises à faire découvrir
  | "monde"       // Recettes locales / WeCook x WeTravel
  | "communauté"  // Partage membres
  | "panier";     // Panier pratique

export type Kind = "snack" | "petit-déjeuner" | "déjeuner" | "diner" | "dessert";

export type Origin =
  | "americain"
  | "latin"
  | "asiatique"
  | "européen"
  | "français"
  | "moyen-orient"
  | "africain"
  | "autre";

export type Recipe = {
  id: string;              // slug/id unique
  title: string;
  section: Section;
  kinds: Kind[];           // snack / petit-déjeuner / déjeuner / diner / dessert
  origin: Origin;
  timeMinutes: number;     // temps total
  budget: 1 | 2 | 3;       // $ / $$ / $$$
  healthy: boolean;
  rating: number;          // 0..5
  cover?: string;          // url image
  tags?: string[];         // libre: ingrédients, contexte, etc.
};

// ---------------------------
// Labels & constantes (réutilisables partout)
// ---------------------------
export const SECTION_LABEL: Record<Section, string> = {
  kids: "Recettes enfants",
  français: "Recettes françaises",
  monde: "Recettes du monde",
  communauté: "Partage membres",
  panier: "Panier pratique",
};

export const KIND_LABEL: Record<Kind, string> = {
  snack: "Snack",
  "petit-déjeuner": "Petit-déjeuner",
  "déjeuner": "Déjeuner",
  diner: "Dîner",
  dessert: "Dessert",
};

export const ORIGIN_LABEL: Record<Origin, string> = {
  americain: "Américaine",
  latin: "Latine",
  asiatique: "Asiatique",
  européen: "Européenne",
  français: "Française",
  "moyen-orient": "Moyen-Orient",
  africain: "Africaine",
  autre: "Autre",
};

export const ALL_SECTIONS: Section[] = ["kids", "français", "monde", "communauté", "panier"];
export const ALL_KINDS: Kind[] = ["snack", "petit-déjeuner", "déjeuner", "diner", "dessert"];
export const ALL_ORIGINS: Origin[] = [
  "americain",
  "latin",
  "asiatique",
  "européen",
  "français",
  "moyen-orient",
  "africain",
  "autre",
];

// ---------------------------
// Données (mock) — plug & play CMS/DB plus tard
// ---------------------------
export const RECIPES: Recipe[] = [
  {
    id: "crepes-maison",
    title: "Crêpes maison (classiques)",
    section: "français",
    kinds: ["dessert", "snack"],
    origin: "français",
    timeMinutes: 15,
    budget: 1,
    healthy: false,
    rating: 4.8,
    tags: ["œufs", "lait", "farine", "rapide"],
  },
  {
    id: "quiche-lorraine-facile",
    title: "Quiche lorraine facile",
    section: "français",
    kinds: ["diner"],
    origin: "français",
    timeMinutes: 40,
    budget: 2,
    healthy: false,
    rating: 4.6,
    tags: ["four", "famille", "classique"],
  },
  {
    id: "mac-and-cheese-kids-light",
    title: "Mac & Cheese allégé (kids)",
    section: "kids",
    kinds: ["diner"],
    origin: "americain",
    timeMinutes: 20,
    budget: 1,
    healthy: true,
    rating: 4.3,
    tags: ["enfants", "rapide", "cheddar"],
  },
  {
    id: "bento-japonais-simple",
    title: "Bento japonais simple",
    section: "monde",
    kinds: ["déjeuner"],
    origin: "asiatique",
    timeMinutes: 30,
    budget: 2,
    healthy: true,
    rating: 4.7,
    tags: ["lunchbox", "riz", "protéines"],
  },
  {
    id: "guacamole-quesadillas",
    title: "Guacamole + Quesadillas",
    section: "monde",
    kinds: ["snack", "déjeuner"],
    origin: "latin",
    timeMinutes: 10,
    budget: 1,
    healthy: true,
    rating: 4.5,
    tags: ["avocat", "rapide", "sans-cuisson"],
  },
  {
    id: "brownies-membres",
    title: "Brownies à partager (membres)",
    section: "communauté",
    kinds: ["dessert"],
    origin: "americain",
    timeMinutes: 35,
    budget: 1,
    healthy: false,
    rating: 4.9,
    tags: ["chocolat", "moelleux", "top-mois"],
  },
  {
    id: "one-pan-pasta",
    title: "One-pan pasta (panier pratique)",
    section: "panier",
    kinds: ["diner"],
    origin: "européen",
    timeMinutes: 18,
    budget: 1,
    healthy: true,
    rating: 4.2,
    tags: ["une-poêle", "15-20min", "économe"],
  },
  {
    id: "taboule-express",
    title: "Taboulé express",
    section: "monde",
    kinds: ["déjeuner"],
    origin: "moyen-orient",
    timeMinutes: 15,
    budget: 1,
    healthy: true,
    rating: 4.1,
    tags: ["frais", "été", "végétarien"],
  },
];
