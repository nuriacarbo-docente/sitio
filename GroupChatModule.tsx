import { TravelPackageTemplate } from "./types";

export const TEMPLATE_PACKAGES: TravelPackageTemplate[] = [
  {
    id: "pkg-1",
    title: "Ibiza Sound & Sun Paradise",
    destination: "Ibiza, España",
    description: "La escapada definitiva para exprimir los mejores clubs de playa, calas turquesas y puestas de sol legendarias con música chill.",
    duration: 4,
    vibe: "Fiesta y Playa",
    budget: "alto",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    companionsCount: 4,
    suggestedFriends: ["Sofi", "Lucas", "Dani", "Mateo"]
  },
  {
    id: "pkg-2",
    title: "Aventura Salvaje en Patagonia",
    destination: "El Calafate & Chaltén, Argentina",
    description: "Trekking glaciar, fogones nocturnos bajo el cielo austral y cabañas acogedoras en mitad del bosque andino para desconectar.",
    duration: 6,
    vibe: "Aventura y Naturaleza",
    budget: "medio",
    image: "https://images.unsplash.com/photo-1517760444937-f6397edcbbcd?auto=format&fit=crop&w=800&q=80",
    companionsCount: 3,
    suggestedFriends: ["Valen", "Marcos", "Clara"]
  },
  {
    id: "pkg-3",
    title: "Gastro & Manga Explorer en Tokio",
    destination: "Tokio, Japón",
    description: "Ruta de arcade clásico en Akihabara, templos centenarios, karaokes privados y catas de ramen en callejones escondidos.",
    duration: 7,
    vibe: "Cultural y Gastronómico",
    budget: "alto",
    image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80",
    companionsCount: 5,
    suggestedFriends: ["Yuki", "Leo", "Pau", "Santi", "Micky"]
  },
  {
    id: "pkg-4",
    title: "Ruta de Carretera por la Costa Amalfitana",
    destination: "Costera Amalfitana, Italia",
    description: "Alquiler de coche clásico para recorrer desfiladeros mediterráneos de ensueño, pizza rústica en acantilados y limoncello al final del día.",
    duration: 5,
    vibe: "Relax y Carretera",
    budget: "medio",
    image: "https://images.unsplash.com/photo-1498503182468-3b51cbb6cb24?auto=format&fit=crop&w=800&q=80",
    companionsCount: 4,
    suggestedFriends: ["Emma", "Hugo", "Nico", "Julieta"]
  }
];

export const VIBES_LIST = [
  { id: "Fiesta", label: "🕺 Fiesta & Vida Nocturna", desc: "Clubs, deejays, bailes y bares divertidos" },
  { id: "Aventura", label: "⛰️ Aventura & Adrenalina", desc: "Trekking, kayak, escalada y rutas salvajes" },
  { id: "Relax", label: "🏖️ Relax en la Playa", desc: "Calas tranquilas, spa, siestas al sol y calma" },
  { id: "Cultural", label: "🏛️ Cultural & Histórico", desc: "Museos, arquitectura misteriosa y monumentos" },
  { id: "Gastronómico", label: "🍕 Foodie & Gastronómico", desc: "Mercados locales, street food y catas grupales" }
];
