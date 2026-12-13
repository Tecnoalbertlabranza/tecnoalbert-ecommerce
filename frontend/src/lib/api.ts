import { DEMO_LAPTOPS } from "@/data/fallback";
import { Laptop } from "@/lib/types";

const BACKEND_URL = (process.env.BACKEND_URL || "").replace(/\/+$/, "");
const BACKEND_API_KEY = process.env.BACKEND_API_KEY || "";

export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "56930737118").replace(/\D/g, "");
export const TECNOALBERT_URL = process.env.NEXT_PUBLIC_TECNOALBERT_URL || "https://tecnoalbertlabranza.vercel.app";

function mapImageUrlsToProxy(laptop: Laptop): Laptop {
  return {
    ...laptop,
    image_urls: (laptop.images || []).map(
      (img) => `/api/media/${encodeURIComponent(laptop.slug)}/${encodeURIComponent(img)}`
    ),
  };
}

export interface CatalogResult {
  items: Laptop[];
  isDemo: boolean;
}

export async function fetchLaptops(): Promise<CatalogResult> {
  if (!BACKEND_URL) {
    return { items: DEMO_LAPTOPS, isDemo: true };
  }

  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

  try {
    const res = await fetch(`${BACKEND_URL}/api/laptops`, {
      headers: {
        "x-internal-key": BACKEND_API_KEY,
      },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 60, tags: ["laptops"] },
    });

    if (!res.ok) {
      if (isBuildPhase) {
        return { items: [], isDemo: false };
      }
      throw new Error(`Backend HTTP ${res.status}`);
    }

    const data = (await res.json()) as { items?: Laptop[] };
    return {
      items: (data.items || []).map(mapImageUrlsToProxy),
      isDemo: false,
    };
  } catch (err) {
    if (isBuildPhase) {
      return { items: [], isDemo: false };
    }
    // Lanzar en runtime permite que Vercel conserve la última caché ISR válida (stale-if-error)
    throw err;
  }
}

export async function fetchLaptopBySlug(slug: string): Promise<{ item: Laptop | null; isDemo: boolean }> {
  if (!BACKEND_URL) {
    const found = DEMO_LAPTOPS.find((item) => item.slug === slug) || null;
    return { item: found, isDemo: true };
  }

  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

  try {
    const res = await fetch(`${BACKEND_URL}/api/laptops/${encodeURIComponent(slug)}`, {
      headers: {
        "x-internal-key": BACKEND_API_KEY,
      },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 60, tags: ["laptops", `laptop-${slug}`] },
    });

    if (res.status === 404) {
      return { item: null, isDemo: false };
    }
    if (!res.ok) {
      if (isBuildPhase) {
        return { item: null, isDemo: false };
      }
      throw new Error(`Backend HTTP ${res.status}`);
    }

    const laptop = (await res.json()) as Laptop;
    return { item: mapImageUrlsToProxy(laptop), isDemo: false };
  } catch (err) {
    if (isBuildPhase) {
      return { item: null, isDemo: false };
    }
    throw err;
  }
}

export function formatClp(value: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(value);
}

export function buildWhatsappUrl(laptop: Laptop): string {
  const priceText = formatClp(laptop.price_clp);
  const message =
    `Hola LlaimaCore (Tecno Albert Labranza), me interesa la laptop ${laptop.title} ` +
    `(Código ${laptop.sku}) publicada a ${priceText} en su catálogo. ¿Sigue disponible?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
