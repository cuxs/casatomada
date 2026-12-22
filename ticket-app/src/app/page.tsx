import type { Metadata } from "next";
import { type EventConfig, getEventConfig } from "@/config";
import { isLandingSoldOut } from "@/lib/events";
import { PRICE_OPTIONS, SALE_CUTOFF } from "@/lib/pricing";
import HomePageClient from "./home-page-client";

// The sold out flag is toggled from the admin panel, so it has to be read on
// every request instead of being baked in at build time.
export const dynamic = "force-dynamic";

async function loadEventConfig(): Promise<EventConfig> {
  const config = getEventConfig();
  return { ...config, soldOut: config.soldOut || (await isLandingSoldOut()) };
}

function getDescription(soldOut: boolean): string {
  if (soldOut) return "Sold out";
  if (new Date() < SALE_CUTOFF) {
    const prices = PRICE_OPTIONS.map(
      (o) => `${o.label} $${o.price.toLocaleString("es-AR")}`,
    ).join(" · ");
    return `${prices.charAt(0).toUpperCase()}${prices.slice(1)} — Conseguí tu entrada`;
  }
  return "Casa Tomada";
}

export async function generateMetadata(): Promise<Metadata> {
  const { soldOut } = await loadEventConfig();
  const description = getDescription(soldOut);
  return {
    title: "Casa Tomada — Entradas",
    description,
    openGraph: {
      title: "Casa Tomada",
      description,
      images: [
        {
          url: "/comprar-entradas/navidad-2412.jpg",
          width: 800,
          height: 1000,
          alt: "Casa Tomada — Entradas",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Casa Tomada",
      description,
      images: ["/comprar-entradas/navidad-2412.jpg"],
    },
  };
}

export default async function HomePage() {
  return <HomePageClient eventConfig={await loadEventConfig()} />;
}
