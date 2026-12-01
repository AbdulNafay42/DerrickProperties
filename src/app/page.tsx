import { Hero } from "@/components/home/Hero";
import { StatsStrip } from "@/components/home/StatsStrip";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { Configurator } from "@/components/configurator/Configurator";
import { ThicknessComparison } from "@/components/home/ThicknessComparison";
import { ConstructionSection } from "@/components/home/ConstructionSection";
import { TechnicalDiagrams } from "@/components/diagrams/TechnicalDiagrams";
import { FlooringVisualizer } from "@/components/home/FlooringVisualizer";
import { FurnitureSection } from "@/components/home/FurnitureSection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Sectors } from "@/components/home/Sectors";
import { SpecSupport } from "@/components/home/SpecSupport";
import { ClosingCta } from "@/components/home/ClosingCta";

export default function Home() {
  return (
    <>
      <Hero />
      <StatsStrip />
      <CategoryShowcase />
      <Configurator />
      <ThicknessComparison />
      <ConstructionSection />
      <TechnicalDiagrams />
      <FlooringVisualizer />
      <FurnitureSection />
      <FeaturedProducts />
      <Sectors />
      <SpecSupport />
      <ClosingCta />
    </>
  );
}
