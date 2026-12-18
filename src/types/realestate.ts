export type PlotStatus = "available" | "reserved" | "sold";
export type VastuFacing = "East" | "North-East" | "North" | "South-East" | "West";
export type VillaOptionId = "plot-only" | "2bhk-simplex" | "3bhk-duplex" | "4bhk-luxury";
export type TownshipId = "janapriya-abasan" | "griha-lakshmi-niwas" | "griha-pravesh-city";
export type LightingMode = "day" | "sunset" | "night";
export type CameraPresetId = "masterplan" | "aerial" | "avenue" | "centerpiece" | "topdown";

export interface VillaOption {
  id: VillaOptionId;
  name: string;
  tagline: string;
  builtUpSqFt: number;
  bedrooms: number;
  bathrooms: number;
  floors: number;
  constructionCostLakhs: number;
  highlights: string[];
}

export interface PlotUnit {
  id: string;
  townshipId: TownshipId;
  code: string;
  zone: "Park-Facing" | "Corner Prime" | "Clubhouse Avenue" | "Lakefront" | "Ready Villa";
  kottah: number;
  areaSqFt: number;
  roadWidthFt: number;
  facing: VastuFacing;
  landPriceLakhs: number;
  status: PlotStatus;
  defaultVilla: VillaOptionId;
  gridX: number;
  gridZ: number;
  widthUnits: number;
  depthUnits: number;
  reraRef: string;
}

export interface TownshipInfo {
  id: TownshipId;
  name: string;
  location: string;
  pinCode: string;
  totalAcres: string;
  priceRange: string;
  possession: string;
  tagline: string;
  highlights: string[];
  accentColor: string;
  hasPond: boolean;
  coords: { lat: number; lng: number };
}

export interface LeadRecord {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email: string;
  townshipId: TownshipId;
  plotCode: string;
  villaOption: VillaOptionId;
  estimatedTotalLakhs: number;
  visitDate: string;
  notes: string;
  status: "New" | "Contacted" | "Site Visit Scheduled";
}
