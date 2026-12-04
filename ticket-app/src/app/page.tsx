import type { Metadata } from "next";
import { getEventConfig } from "@/config";
import { PRICE_OPTIONS, SALE_CUTOFF } from "@/lib/pricing";
import HomePageClient from "./home-page-client";

function getPricesDescription(): string {
  if (new Date() < SALE_CUTOFF) {
    const prices = PRICE_OPTIONS.map(
      (o) => `${o.label} $${o.price.toLocaleString("es-AR")}`,
    ).join(" · ");
    return `${prices.charAt(0).toUpperCase()}${prices.slice(1)} — Conseguí tu entrada`;
  }
  return "Casa Tomada";
}

export async function generateMetadata(): Promise<Metadata> {
  const description = getPricesDescription();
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

export default function HomePage() {
  return <HomePageClient eventConfig={getEventConfig()} />;
}
