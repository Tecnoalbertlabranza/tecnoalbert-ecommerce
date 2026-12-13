export type LaptopStatus = "disponible" | "reservada" | "vendida";

export type LaptopCategory =
  | "oficina_estudio"
  | "diseno_ingenieria"
  | "programacion"
  | "gamer_pro"
  | "ultrabook_ejecutiva";

export interface Laptop {
  id: number;
  sku: string;
  slug: string;
  brand: string;
  model: string;
  title: string;
  subtitle: string;
  category: LaptopCategory;
  status: LaptopStatus;
  price_clp: number;
  reference_price_clp?: number | null;
  condition_grade: string;
  origin_label: string;
  cpu: string;
  ram: string;
  storage: string;
  screen: string;
  graphics: string;
  battery_health: string;
  keyboard_layout: string;
  ports: string;
  weight: string;
  charger_included: boolean;
  original_parts: boolean;
  maintenance_done: boolean;
  warranty_months: number;
  description: string;
  highlights: string[];
  checklist: string[];
  images: string[];
  image_urls: string[];
  featured: boolean;
  created_at: string;
  updated_at: string;
}

export const CATEGORY_LABELS: Record<LaptopCategory, string> = {
  oficina_estudio: "Oficina y Estudio",
  ultrabook_ejecutiva: "Ultrabook Ejecutiva",
  programacion: "Programación e Ingeniería",
  diseno_ingenieria: "Diseño y Edición",
  gamer_pro: "Alto Rendimiento / Gamer",
};

export const STATUS_LABELS: Record<LaptopStatus, string> = {
  disponible: "Disponible",
  reservada: "Reservada",
  vendida: "Vendida",
};
