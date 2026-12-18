import { TownshipInfo, VillaOption, PlotUnit } from "@/types/realestate";

export const COMPANY_INFO = {
  brandName: "Griha Pravesh",
  tagline: "Spatial Township & Custom Villa Architecture — Durgapur",
  address: "4/10, Central Park, Doctor's Colony, City Centre, Durgapur, West Bengal 713216",
  phoneDisplay: "+91 99331 57955",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919933157955",
  email: "hr.grihapravesh2@gmail.com"
};

export const VILLA_OPTIONS: VillaOption[] = [
  {
    id: "plot-only",
    name: "Prime Residential Plot",
    tagline: "Freehold clear-title plot with 24x7 water, power & paved roads",
    builtUpSqFt: 0,
    bedrooms: 0,
    bathrooms: 0,
    floors: 0,
    constructionCostLakhs: 0,
    highlights: ["Clear Freehold Title", "Boundary Wall Ready", "24x7 Power & Water"]
  },
  {
    id: "2bhk-simplex",
    name: "2 BHK Vastu Simplex",
    tagline: "Single-level modern bungalow with private lawn & car porch",
    builtUpSqFt: 1150,
    bedrooms: 2,
    bathrooms: 2,
    floors: 1,
    constructionCostLakhs: 14.5,
    highlights: ["Vitrified Tile Flooring", "Modular Kitchen Ready", "Private Garden Deck"]
  },
  {
    id: "3bhk-duplex",
    name: "3 BHK Signature Duplex",
    tagline: "Double-height living hall, upper lounge & sunset terrace",
    builtUpSqFt: 1650,
    bedrooms: 3,
    bathrooms: 3,
    floors: 2,
    constructionCostLakhs: 21.8,
    highlights: ["Double-Height Foyer", "Sunset Sky Terrace", "Covered Car Parking"]
  },
  {
    id: "4bhk-luxury",
    name: "4 BHK Crown Villa",
    tagline: "Flagship architectural villa with courtyard & rooftop pergola",
    builtUpSqFt: 2200,
    bedrooms: 4,
    bathrooms: 4,
    floors: 2,
    constructionCostLakhs: 29.5,
    highlights: ["Private Courtyard", "Rooftop Pergola Lounge", "Smart Home Pre-Wired"]
  }
];

export const TOWNSHIPS: TownshipInfo[] = [
  {
    id: "janapriya-abasan",
    name: "Janapriya Abasan",
    location: "Andal – Khandra Corridor, Durgapur",
    pinCode: "713321",
    totalAcres: "60 Acres Gated Township",
    priceRange: "₹9.75 L – ₹38.5 L",
    possession: "Ready Plots & Custom Villas",
    tagline: "Airport-corridor gated community with cricket pitch, clubhouse, temple & jogging avenues.",
    highlights: ["12 Mins to Kazi Nazrul Airport", "Cricket Pitch & Clubhouse", "24x7 Gated Security", "Wide Concrete Avenues"],
    accentColor: "#E8BA5D",
    hasPond: false,
    coords: { lat: 23.5882, lng: 87.2114 }
  },
  {
    id: "griha-lakshmi-niwas",
    name: "Griha Lakshmi Niwas",
    location: "Ichapur Road, Durgapur",
    pinCode: "713212",
    totalAcres: "28 Acres Lakefront Enclave",
    priceRange: "₹10.5 L – ₹41.0 L",
    possession: "Phase 1 & 2 Open",
    tagline: "Serene low-rise township centered around a natural pond, mini theater, temple & retail plaza.",
    highlights: ["Natural Scenic Pond", "Private Mini Theater", "On-Site Shopping Plaza", "Temple & Children's Park"],
    accentColor: "#38BDF8",
    hasPond: true,
    coords: { lat: 23.5411, lng: 87.2845 }
  },
  {
    id: "griha-pravesh-city",
    name: "Griha Pravesh City Centre",
    location: "City Centre Extension, Durgapur",
    pinCode: "713216",
    totalAcres: "18 Acres Urban Villas",
    priceRange: "₹13.4 L – ₹44.5 L",
    possession: "Limited Prime Inventory",
    tagline: "Minutes from Junction Mall, Mission Hospital & DPS—turnkey plots and bespoke urban villas.",
    highlights: ["Prime City Centre Access", "Play School & Park Zone", "Full Perimeter Boundary", "High Rental Appreciation"],
    accentColor: "#34D399",
    hasPond: false,
    coords: { lat: 23.5427, lng: 87.3022 }
  }
];

export const INITIAL_PLOTS: PlotUnit[] = [
  // Janapriya Abasan (12 interactive 3D plots)
  { id: "JA-A01", townshipId: "janapriya-abasan", code: "JA-A01", zone: "Corner Prime", kottah: 3.0, areaSqFt: 2160, roadWidthFt: 30, facing: "North-East", landPriceLakhs: 13.5, status: "available", defaultVilla: "3bhk-duplex", gridX: -12, gridZ: -10, widthUnits: 4.2, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00121" },
  { id: "JA-A02", townshipId: "janapriya-abasan", code: "JA-A02", zone: "Park-Facing", kottah: 2.5, areaSqFt: 1800, roadWidthFt: 30, facing: "East", landPriceLakhs: 11.4, status: "available", defaultVilla: "2bhk-simplex", gridX: -6.5, gridZ: -10, widthUnits: 3.8, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00122" },
  { id: "JA-A03", townshipId: "janapriya-abasan", code: "JA-A03", zone: "Park-Facing", kottah: 2.5, areaSqFt: 1800, roadWidthFt: 30, facing: "East", landPriceLakhs: 11.2, status: "reserved", defaultVilla: "3bhk-duplex", gridX: -1.5, gridZ: -10, widthUnits: 3.8, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00123" },
  { id: "JA-A04", townshipId: "janapriya-abasan", code: "JA-A04", zone: "Ready Villa", kottah: 3.2, areaSqFt: 2304, roadWidthFt: 30, facing: "North-East", landPriceLakhs: 14.2, status: "sold", defaultVilla: "4bhk-luxury", gridX: 6.5, gridZ: -10, widthUnits: 4.4, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00124" },
  { id: "JA-A05", townshipId: "janapriya-abasan", code: "JA-A05", zone: "Clubhouse Avenue", kottah: 2.2, areaSqFt: 1584, roadWidthFt: 25, facing: "North", landPriceLakhs: 10.2, status: "available", defaultVilla: "plot-only", gridX: 12, gridZ: -10, widthUnits: 3.8, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00125" },
  { id: "JA-B01", townshipId: "janapriya-abasan", code: "JA-B01", zone: "Corner Prime", kottah: 2.8, areaSqFt: 2016, roadWidthFt: 25, facing: "East", landPriceLakhs: 12.6, status: "available", defaultVilla: "3bhk-duplex", gridX: -12, gridZ: -2.5, widthUnits: 4.2, depthUnits: 3.8, reraRef: "WBRERA/P/PAS/2025/00126" },
  { id: "JA-B02", townshipId: "janapriya-abasan", code: "JA-B02", zone: "Park-Facing", kottah: 2.0, areaSqFt: 1440, roadWidthFt: 25, facing: "North", landPriceLakhs: 9.75, status: "available", defaultVilla: "plot-only", gridX: -6.5, gridZ: -2.5, widthUnits: 3.8, depthUnits: 3.8, reraRef: "WBRERA/P/PAS/2025/00127" },
  { id: "JA-B03", townshipId: "janapriya-abasan", code: "JA-B03", zone: "Ready Villa", kottah: 2.5, areaSqFt: 1800, roadWidthFt: 25, facing: "East", landPriceLakhs: 11.8, status: "available", defaultVilla: "2bhk-simplex", gridX: 6.5, gridZ: -2.5, widthUnits: 4.0, depthUnits: 3.8, reraRef: "WBRERA/P/PAS/2025/00128" },
  { id: "JA-B04", townshipId: "janapriya-abasan", code: "JA-B04", zone: "Clubhouse Avenue", kottah: 3.0, areaSqFt: 2160, roadWidthFt: 25, facing: "South-East", landPriceLakhs: 13.1, status: "reserved", defaultVilla: "3bhk-duplex", gridX: 12, gridZ: -2.5, widthUnits: 4.0, depthUnits: 3.8, reraRef: "WBRERA/P/PAS/2025/00129" },
  { id: "JA-C01", townshipId: "janapriya-abasan", code: "JA-C01", zone: "Corner Prime", kottah: 3.5, areaSqFt: 2520, roadWidthFt: 30, facing: "North-East", landPriceLakhs: 15.0, status: "available", defaultVilla: "4bhk-luxury", gridX: -12, gridZ: 7.5, widthUnits: 4.4, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00130" },
  { id: "JA-C02", townshipId: "janapriya-abasan", code: "JA-C02", zone: "Park-Facing", kottah: 2.4, areaSqFt: 1728, roadWidthFt: 25, facing: "North", landPriceLakhs: 10.9, status: "sold", defaultVilla: "2bhk-simplex", gridX: -6.5, gridZ: 7.5, widthUnits: 3.8, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00131" },
  { id: "JA-C03", townshipId: "janapriya-abasan", code: "JA-C03", zone: "Clubhouse Avenue", kottah: 2.6, areaSqFt: 1872, roadWidthFt: 25, facing: "East", landPriceLakhs: 11.9, status: "available", defaultVilla: "plot-only", gridX: 12, gridZ: 7.5, widthUnits: 4.0, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00132" },

  // Griha Lakshmi Niwas (10 interactive 3D plots around natural pond)
  { id: "GLN-L01", townshipId: "griha-lakshmi-niwas", code: "GLN-L01", zone: "Lakefront", kottah: 3.0, areaSqFt: 2160, roadWidthFt: 30, facing: "North-East", landPriceLakhs: 14.8, status: "available", defaultVilla: "4bhk-luxury", gridX: -11.5, gridZ: -9.5, widthUnits: 4.4, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00201" },
  { id: "GLN-L02", townshipId: "griha-lakshmi-niwas", code: "GLN-L02", zone: "Lakefront", kottah: 2.5, areaSqFt: 1800, roadWidthFt: 25, facing: "East", landPriceLakhs: 12.5, status: "available", defaultVilla: "3bhk-duplex", gridX: -6.0, gridZ: -9.5, widthUnits: 3.9, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00202" },
  { id: "GLN-L03", townshipId: "griha-lakshmi-niwas", code: "GLN-L03", zone: "Lakefront", kottah: 2.5, areaSqFt: 1800, roadWidthFt: 25, facing: "East", landPriceLakhs: 12.2, status: "reserved", defaultVilla: "2bhk-simplex", gridX: 6.5, gridZ: -9.5, widthUnits: 3.9, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00203" },
  { id: "GLN-L04", townshipId: "griha-lakshmi-niwas", code: "GLN-L04", zone: "Corner Prime", kottah: 3.2, areaSqFt: 2304, roadWidthFt: 30, facing: "North", landPriceLakhs: 15.4, status: "available", defaultVilla: "3bhk-duplex", gridX: 12.0, gridZ: -9.5, widthUnits: 4.3, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00204" },
  { id: "GLN-P01", townshipId: "griha-lakshmi-niwas", code: "GLN-P01", zone: "Park-Facing", kottah: 2.2, areaSqFt: 1584, roadWidthFt: 25, facing: "East", landPriceLakhs: 10.5, status: "available", defaultVilla: "plot-only", gridX: -11.5, gridZ: -2.0, widthUnits: 4.0, depthUnits: 3.8, reraRef: "WBRERA/P/PAS/2025/00205" },
  { id: "GLN-P02", townshipId: "griha-lakshmi-niwas", code: "GLN-P02", zone: "Ready Villa", kottah: 2.8, areaSqFt: 2016, roadWidthFt: 25, facing: "South-East", landPriceLakhs: 13.6, status: "sold", defaultVilla: "3bhk-duplex", gridX: 12.0, gridZ: -2.0, widthUnits: 4.2, depthUnits: 3.8, reraRef: "WBRERA/P/PAS/2025/00206" },
  { id: "GLN-C01", townshipId: "griha-lakshmi-niwas", code: "GLN-C01", zone: "Clubhouse Avenue", kottah: 2.6, areaSqFt: 1872, roadWidthFt: 25, facing: "North-East", landPriceLakhs: 12.9, status: "available", defaultVilla: "2bhk-simplex", gridX: -11.5, gridZ: 7.5, widthUnits: 4.0, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00207" },
  { id: "GLN-C02", townshipId: "griha-lakshmi-niwas", code: "GLN-C02", zone: "Lakefront", kottah: 3.0, areaSqFt: 2160, roadWidthFt: 25, facing: "North", landPriceLakhs: 14.5, status: "available", defaultVilla: "plot-only", gridX: -6.0, gridZ: 7.5, widthUnits: 4.0, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00208" },
  { id: "GLN-C03", townshipId: "griha-lakshmi-niwas", code: "GLN-C03", zone: "Ready Villa", kottah: 2.5, areaSqFt: 1800, roadWidthFt: 25, facing: "East", landPriceLakhs: 12.4, status: "available", defaultVilla: "2bhk-simplex", gridX: 6.5, gridZ: 7.5, widthUnits: 3.9, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00209" },
  { id: "GLN-C04", townshipId: "griha-lakshmi-niwas", code: "GLN-C04", zone: "Corner Prime", kottah: 3.4, areaSqFt: 2448, roadWidthFt: 30, facing: "North-East", landPriceLakhs: 16.2, status: "reserved", defaultVilla: "4bhk-luxury", gridX: 12.0, gridZ: 7.5, widthUnits: 4.4, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00210" },

  // Griha Pravesh City Centre (8 prime urban plots)
  { id: "GPC-01", townshipId: "griha-pravesh-city", code: "GPC-01", zone: "Corner Prime", kottah: 3.0, areaSqFt: 2160, roadWidthFt: 35, facing: "North-East", landPriceLakhs: 18.5, status: "available", defaultVilla: "4bhk-luxury", gridX: -11.5, gridZ: -9.5, widthUnits: 4.4, depthUnits: 4.2, reraRef: "WBRERA/P/PAS/2025/00301" },
  { id: "GPC-02", townshipId: "griha-pravesh-city", code: "GPC-02", zone: "Park-Facing", kottah: 2.5, areaSqFt: 1800, roadWidthFt: 30, facing: "East", landPriceLakhs: 15.8, status: "available", defaultVilla: "3bhk-duplex", gridX: -5.5, gridZ: -9.5, widthUnits: 4.0, depthUnits: 4.2, reraRef: "WBRERA/P/PAS/2025/00302" },
  { id: "GPC-03", townshipId: "griha-pravesh-city", code: "GPC-03", zone: "Ready Villa", kottah: 2.8, areaSqFt: 2016, roadWidthFt: 30, facing: "East", landPriceLakhs: 17.2, status: "sold", defaultVilla: "3bhk-duplex", gridX: 6.5, gridZ: -9.5, widthUnits: 4.2, depthUnits: 4.2, reraRef: "WBRERA/P/PAS/2025/00303" },
  { id: "GPC-04", townshipId: "griha-pravesh-city", code: "GPC-04", zone: "Clubhouse Avenue", kottah: 2.2, areaSqFt: 1584, roadWidthFt: 25, facing: "North", landPriceLakhs: 13.4, status: "available", defaultVilla: "plot-only", gridX: 12.0, gridZ: -9.5, widthUnits: 3.8, depthUnits: 4.2, reraRef: "WBRERA/P/PAS/2025/00304" },
  { id: "GPC-05", townshipId: "griha-pravesh-city", code: "GPC-05", zone: "Park-Facing", kottah: 2.6, areaSqFt: 1872, roadWidthFt: 30, facing: "North-East", landPriceLakhs: 16.4, status: "reserved", defaultVilla: "2bhk-simplex", gridX: -11.5, gridZ: 7.5, widthUnits: 4.0, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00305" },
  { id: "GPC-06", townshipId: "griha-pravesh-city", code: "GPC-06", zone: "Ready Villa", kottah: 3.0, areaSqFt: 2160, roadWidthFt: 30, facing: "East", landPriceLakhs: 18.0, status: "available", defaultVilla: "3bhk-duplex", gridX: -5.5, gridZ: 7.5, widthUnits: 4.2, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00306" },
  { id: "GPC-07", townshipId: "griha-pravesh-city", code: "GPC-07", zone: "Clubhouse Avenue", kottah: 2.4, areaSqFt: 1728, roadWidthFt: 25, facing: "South-East", landPriceLakhs: 14.9, status: "available", defaultVilla: "2bhk-simplex", gridX: 6.5, gridZ: 7.5, widthUnits: 4.0, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00307" },
  { id: "GPC-08", townshipId: "griha-pravesh-city", code: "GPC-08", zone: "Corner Prime", kottah: 3.2, areaSqFt: 2304, roadWidthFt: 35, facing: "North-East", landPriceLakhs: 19.6, status: "available", defaultVilla: "4bhk-luxury", gridX: 12.0, gridZ: 7.5, widthUnits: 4.4, depthUnits: 4.0, reraRef: "WBRERA/P/PAS/2025/00308" }
];

export const CONNECTIVITY_POIS = [
  { id: "airport", name: "Kazi Nazrul Islam Airport (Andal)", distanceKm: 7.2, driveMins: 12, category: "Transit", angleDeg: -38, radius: 18 },
  { id: "nh2", name: "NH-19 / Grand Trunk Road", distanceKm: 3.4, driveMins: 6, category: "Highway", angleDeg: 22, radius: 13 },
  { id: "andal-stn", name: "Andal Junction Railway Station", distanceKm: 5.8, driveMins: 10, category: "Transit", angleDeg: -125, radius: 15 },
  { id: "junction-mall", name: "Junction Mall & City Centre", distanceKm: 10.5, driveMins: 18, category: "Lifestyle", angleDeg: 68, radius: 20 },
  { id: "mission-hosp", name: "The Mission Hospital, Durgapur", distanceKm: 9.1, driveMins: 15, category: "Healthcare", angleDeg: 118, radius: 17 },
  { id: "dps", name: "Delhi Public School (DPS Durgapur)", distanceKm: 8.4, driveMins: 14, category: "Education", angleDeg: 162, radius: 16 }
];
