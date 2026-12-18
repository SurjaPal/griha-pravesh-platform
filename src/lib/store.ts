import fs from "fs";
import path from "path";
import { INITIAL_PLOTS } from "@/data/townships";
import { LeadRecord, PlotStatus, PlotUnit } from "@/types/realestate";

const DATA_DIR = path.join(process.cwd(), "data");
const INVENTORY_FILE = path.join(DATA_DIR, "inventory.json");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function atomicWriteJson(filePath: string, data: unknown) {
  ensureDataDir();
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, filePath);
}

export function getAllPlots(): PlotUnit[] {
  ensureDataDir();
  if (!fs.existsSync(INVENTORY_FILE)) {
    atomicWriteJson(INVENTORY_FILE, INITIAL_PLOTS);
    return INITIAL_PLOTS;
  }
  try {
    const raw = fs.readFileSync(INVENTORY_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PLOTS;
  } catch {
    return INITIAL_PLOTS;
  }
}

export function updatePlotInventory(
  plotId: string,
  updates: { status?: PlotStatus; landPriceLakhs?: number }
): PlotUnit | null {
  const plots = getAllPlots();
  const idx = plots.findIndex((p) => p.id === plotId);
  if (idx === -1) return null;

  const updated: PlotUnit = {
    ...plots[idx],
    ...(updates.status ? { status: updates.status } : {}),
    ...(typeof updates.landPriceLakhs === "number"
      ? { landPriceLakhs: Number(updates.landPriceLakhs.toFixed(2)) }
      : {})
  };
  plots[idx] = updated;
  atomicWriteJson(INVENTORY_FILE, plots);
  return updated;
}

export function getAllLeads(): LeadRecord[] {
  ensureDataDir();
  if (!fs.existsSync(LEADS_FILE)) {
    const seedLeads: LeadRecord[] = [
      {
        id: "LD-2026-001",
        createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
        name: "Anirban Mukherjee",
        phone: "9832145670",
        email: "anirban.m@example.com",
        townshipId: "janapriya-abasan",
        plotCode: "JA-A01",
        villaOption: "3bhk-duplex",
        estimatedTotalLakhs: 35.3,
        visitDate: "2026-12-20",
        notes: "Interested in corner plot near Andal Airport corridor.",
        status: "Site Visit Scheduled"
      },
      {
        id: "LD-2026-002",
        createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
        name: "Priyanka Sen",
        phone: "9434011223",
        email: "priyanka.sen@example.com",
        townshipId: "griha-lakshmi-niwas",
        plotCode: "GLN-L01",
        villaOption: "4bhk-luxury",
        estimatedTotalLakhs: 44.3,
        visitDate: "2026-12-21",
        notes: "Looking for lakefront East-facing bungalow.",
        status: "New"
      }
    ];
    atomicWriteJson(LEADS_FILE, seedLeads);
    return seedLeads;
  }
  try {
    const raw = fs.readFileSync(LEADS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addLead(lead: LeadRecord): LeadRecord {
  const leads = getAllLeads();
  const next = [lead, ...leads].slice(0, 500);
  atomicWriteJson(LEADS_FILE, next);
  return lead;
}
