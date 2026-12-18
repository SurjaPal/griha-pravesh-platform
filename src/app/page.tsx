import LandingShowcase from "@/components/LandingShowcase";
import { getAllPlots } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialPlots = getAllPlots();
  return <LandingShowcase initialPlots={initialPlots} />;
}
