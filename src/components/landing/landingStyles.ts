import { PlotUnit, TownshipInfo } from "@/types/realestate";

export type PortfolioFilter = "all" | "airport" | "lakefront" | "city" | "available";

export interface TownshipSummary {
  township: TownshipInfo;
  totalPlots: number;
  availableCount: number;
  samplePlotId: string;
  plots: PlotUnit[];
}

export interface InventoryStats {
  total: number;
  available: number;
  reserved: number;
  sold: number;
}

export const CORRIDOR_BADGES = [
  { label: "Kazi Nazrul Airport", sub: "12 mins" },
  { label: "NH-19 / GT Road", sub: "6 mins" },
  { label: "Junction Mall", sub: "18 mins" },
  { label: "Mission Hospital", sub: "15 mins" },
  { label: "DPS Durgapur", sub: "14 mins" },
  { label: "WBRERA Registered", sub: "Clear Title" }
];

export const GLASS_PANEL =
  "border border-white/[0.14] bg-[#14141A]/55 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl transition duration-300 hover:border-white/25 hover:bg-[#1A1A24]/65";

export const GLASS_INNER =
  "border border-white/[0.11] bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl";
