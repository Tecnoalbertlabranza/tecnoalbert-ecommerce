import { CatalogSection } from "@/components/CatalogSection";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
import { TrustBar } from "@/components/TrustBar";
import { fetchLaptops } from "@/lib/api";

export const revalidate = 60;

export default async function HomePage() {
  const { items, isDemo } = await fetchLaptops();

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TrustBar />
        <CatalogSection items={items} isDemo={isDemo} />
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
