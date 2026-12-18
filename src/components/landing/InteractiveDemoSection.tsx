"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ApartmentReferenceScene3D from "@/components/apartment-scene/ApartmentReferenceScene3D";
import {
  DEMO_APARTMENT_BUILDINGS,
  DEMO_APARTMENTS
} from "@/components/apartment-scene/ApartmentDemoData";
import {
  ApartmentCameraPreset,
  PickingUserData
} from "@/components/apartment-scene/ApartmentSceneTypes";
import { LightingMode } from "@/types/realestate";
import {
  ArrowUpRight,
  Check,
  Compass,
  FileText,
  LayoutDashboard,
  Moon,
  Plane,
  Sun,
  Sunset
} from "lucide-react";
import { GLASS_INNER, GLASS_PANEL, InventoryStats } from "./landingStyles";

/**
 * Architectural 3D demo showcase with lazy IntersectionObserver mounting,
 * off-screen RAF pause/resume, and platform capability grid.
 */
export default function InteractiveDemoSection({ stats }: { stats: InventoryStats }) {
  const [previewBuildingId, setPreviewBuildingId] = useState<string | null>(null);
  const [previewApartmentId, setPreviewApartmentId] = useState<string | null>(null);
  const [previewHovered, setPreviewHovered] = useState<PickingUserData | null>(null);
  const [previewLighting, setPreviewLighting] = useState<LightingMode>("day");
  const [previewPreset, setPreviewPreset] = useState<ApartmentCameraPreset>("courtyard");

  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const [previewHasMounted, setPreviewHasMounted] = useState(false);
  const [previewInViewport, setPreviewInViewport] = useState(true);

  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setPreviewHasMounted(true);
      setPreviewInViewport(true);
      return;
    }
    const mountObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPreviewHasMounted(true);
          mountObs.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    const visibilityObs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setPreviewInViewport(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );
    mountObs.observe(el);
    visibilityObs.observe(el);
    return () => {
      mountObs.disconnect();
      visibilityObs.disconnect();
    };
  }, []);

  const previewApartments = useMemo(
    () =>
      previewBuildingId
        ? DEMO_APARTMENTS.filter((a) => a.buildingId === previewBuildingId)
        : DEMO_APARTMENTS.slice(0, 18),
    [previewBuildingId]
  );

  return (
    <section id="features" className="relative z-10 mx-auto max-w-6xl px-6 py-20">
      <div
        id="interactive-preview"
        className={`grid grid-cols-1 items-center gap-10 rounded-3xl p-7 lg:grid-cols-12 lg:p-11 ${GLASS_PANEL}`}
      >
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
            Interactive Apartment Visualization Demo
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Architectural 3D demo
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            Inspect our configurable multi-storey residential reference scene directly in the
            browser. This interactive model uses{" "}
            <span className="font-semibold text-zinc-200">demonstration sample apartments</span>{" "}
            inspired by European courtyard architecture and is distinct from Griha Pravesh Durgapur
            land projects below.
          </p>

          <ul className="mt-6 space-y-3 text-sm text-zinc-200">
            {[
              "3-building modular reconstruction with recessed glazing & glass balconies",
              "Interactive Building → Floor Cutaway → Sample Unit navigation",
              "Day, Sunset & Night lighting presets with warm interior depth",
              "Auto-pauses off-screen to conserve WebGL GPU resources",
              "Clear DEMO DATA labeling separate from live plot inventory"
            ].map((bullet) => (
              <li key={bullet} className="flex items-center gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                  <Check className="h-3 w-3" />
                </span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/explorer?scene=apartment-reference"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-obsidian transition hover:bg-zinc-200"
            >
              Open Fullscreen 3D Demo <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Embedded Live 3D Reference Demo Frame */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-white/20 bg-[#09090B]/70 shadow-[0_18px_45px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#111115]/65 px-4 py-2.5 backdrop-blur-xl">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 rounded-full border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-300">
                  DEMO MODEL
                </span>
                <button
                  onClick={() => {
                    setPreviewBuildingId(null);
                    setPreviewApartmentId(null);
                  }}
                  className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition ${
                    previewBuildingId === null
                      ? "bg-white text-obsidian"
                      : "text-zinc-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  All
                </button>
                {DEMO_APARTMENT_BUILDINGS.map((b, idx) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      setPreviewBuildingId(b.id);
                      setPreviewApartmentId(null);
                    }}
                    className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition ${
                      previewBuildingId === b.id
                        ? "bg-white text-obsidian"
                        : "text-zinc-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    Bldg {idx === 0 ? "A" : idx === 1 ? "B" : "C"}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: "day", icon: Sun },
                    { id: "sunset", icon: Sunset },
                    { id: "night", icon: Moon }
                  ] as const
                ).map(({ id, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setPreviewLighting(id)}
                    title={`Switch to ${id} lighting`}
                    className={`rounded-full p-1.5 transition ${
                      previewLighting === id
                        ? "bg-gold-400 text-obsidian"
                        : "text-zinc-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                  </button>
                ))}
              </div>
            </div>

            <div ref={previewContainerRef} className="relative h-[380px] w-full sm:h-[420px]">
              {previewHasMounted ? (
                <ApartmentReferenceScene3D
                  buildings={DEMO_APARTMENT_BUILDINGS}
                  apartments={DEMO_APARTMENTS}
                  lighting={previewLighting}
                  cameraPreset={previewPreset}
                  selectedBuildingId={previewBuildingId}
                  selectedFloor={null}
                  isolateFloor={false}
                  selectedApartmentId={previewApartmentId}
                  hoveredTarget={previewHovered}
                  paused={!previewInViewport}
                  onSelectTarget={(t) => {
                    if (!t) return;
                    setPreviewBuildingId(t.buildingId);
                    setPreviewApartmentId(t.apartmentId || null);
                  }}
                  onHoverTarget={setPreviewHovered}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#09090B] text-xs uppercase tracking-widest text-zinc-500">
                  Loading Interactive 3D Viewport...
                </div>
              )}

              <div className="absolute bottom-14 left-3 top-3 hidden w-56 flex-col overflow-hidden rounded-xl border border-white/20 bg-[#0D0D12]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-2xl sm:flex">
                <div className="border-b border-white/10 px-3 py-2">
                  <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
                    Demo Units
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-white">
                    {previewBuildingId
                      ? DEMO_APARTMENT_BUILDINGS.find((b) => b.id === previewBuildingId)?.name
                      : "3-Building Courtyard"}
                  </div>
                </div>
                <div className="grid grid-cols-3 border-b border-white/10 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
                  <span>Unit</span>
                  <span>Area</span>
                  <span className="text-right">Demo CHF</span>
                </div>
                <div className="flex-1 divide-y divide-white/[0.06] overflow-y-auto">
                  {previewApartments.map((apt) => {
                    const active = previewApartmentId === apt.id;
                    return (
                      <button
                        key={apt.id}
                        onClick={() => {
                          setPreviewBuildingId(apt.buildingId);
                          setPreviewApartmentId(apt.id);
                        }}
                        onMouseEnter={() =>
                          setPreviewHovered({
                            kind: "apartment",
                            buildingId: apt.buildingId,
                            floorNumber: apt.floorNumber,
                            apartmentId: apt.id
                          })
                        }
                        onMouseLeave={() => setPreviewHovered(null)}
                        className={`grid w-full grid-cols-3 items-center px-3 py-2 text-left text-[11px] transition ${
                          active ? "bg-white/15 text-white" : "text-zinc-300 hover:bg-white/[0.06]"
                        }`}
                      >
                        <span className="flex items-center gap-1.5 font-mono font-semibold">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              apt.status === "available"
                                ? "bg-emerald-400"
                                : apt.status === "reserved"
                                  ? "bg-amber-400"
                                  : "bg-rose-400"
                            }`}
                          />
                          {apt.code}
                        </span>
                        <span className="text-[10px] text-zinc-400">{apt.areaSqM}m²</span>
                        <span className="text-right font-semibold text-gold-300">
                          {apt.demoMonthlyChf.toLocaleString()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/20 bg-[#0D0D12]/65 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl">
                {(
                  [
                    { id: "courtyard", label: "Courtyard" },
                    { id: "aerial", label: "Aerial" },
                    { id: "street", label: "Street" },
                    { id: "facade", label: "Facade" }
                  ] as const
                ).map((cam) => (
                  <button
                    key={cam.id}
                    onClick={() => {
                      setPreviewBuildingId(null);
                      setPreviewApartmentId(null);
                      setPreviewPreset(cam.id);
                    }}
                    className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition ${
                      !previewBuildingId && !previewApartmentId && previewPreset === cam.id
                        ? "bg-white text-obsidian"
                        : "text-zinc-300 hover:bg-white/10"
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Feature Grid Row 1 */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={`flex flex-col justify-between rounded-3xl p-8 ${GLASS_PANEL}`}>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300">
              Architectural Demo Capabilities
            </span>
            <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
              3D floor cutaways &amp; unit focus
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Isolate any storey inside the demonstration buildings to reveal interior room
              partitions, living and bedroom bays, balconies, and illuminated sample apartments.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-white" /> Interactive Building → Floor → Unit drill-down
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-white" /> Courtyard, Aerial, Street, Facade &amp; Top Plan cameras
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-white" /> Clearly marked DEMO DATA sample specs
              </li>
            </ul>
          </div>
          <div className={`mt-7 flex items-center justify-between rounded-2xl p-4 ${GLASS_INNER}`}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-gold-300">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Apartment Reference Explorer</div>
                <div className="text-[11px] text-zinc-400">3 sample buildings · 72 demo units</div>
              </div>
            </div>
            <Link
              href="/explorer?scene=apartment-reference"
              className="rounded-full border border-white/20 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-obsidian"
            >
              Open Demo
            </Link>
          </div>
        </div>

        <div className={`flex flex-col justify-between rounded-3xl p-8 ${GLASS_PANEL}`}>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Built-In CRM &amp; CMS
            </span>
            <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-white">Back panel</h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Run the entire sales process from one Executive Sales Command. Update plot statuses
              (Available, Reserved, Sold), manage site-visit leads, and reach buyers on WhatsApp.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className={`rounded-2xl p-3.5 text-center ${GLASS_INNER}`}>
                <div className="text-2xl font-extrabold text-emerald-400">{stats.available}</div>
                <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Available
                </div>
              </div>
              <div className={`rounded-2xl p-3.5 text-center ${GLASS_INNER}`}>
                <div className="text-2xl font-extrabold text-amber-400">{stats.reserved}</div>
                <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Reserved
                </div>
              </div>
              <div className={`rounded-2xl p-3.5 text-center ${GLASS_INNER}`}>
                <div className="text-2xl font-extrabold text-rose-400">{stats.sold}</div>
                <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Sold
                </div>
              </div>
            </div>
          </div>
          <div className={`mt-7 flex items-center justify-between rounded-2xl p-4 ${GLASS_INNER}`}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
                <LayoutDashboard className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Executive Sales Command</div>
                <div className="text-[11px] text-zinc-400">Protected PIN access (Demo: GP2026)</div>
              </div>
            </div>
            <Link
              href="/admin"
              className="rounded-full bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-obsidian transition hover:bg-zinc-200"
            >
              Open CRM
            </Link>
          </div>
        </div>
      </div>

      {/* 2-Column Feature Grid Row 2 */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={`flex flex-col justify-between rounded-3xl p-8 ${GLASS_PANEL}`}>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Personalized Client Brochure
            </span>
            <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-white">Dynamic PDF</h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Instantly create a print-ready quotation tailored to the client&apos;s chosen plot,
              villa configuration, RERA reference, and current turnkey pricing.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-white" /> Unit-specific specifications &amp; facing
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-white" /> Real-time land + villa turnkey breakdown
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-white" /> Printable &amp; shareable buyer summary
              </li>
            </ul>
          </div>
          <div className="mt-7">
            <a
              href="/api/brochure/JA-A01?villa=3bhk-duplex"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-white hover:text-obsidian"
            >
              <FileText className="h-3.5 w-3.5" /> Preview Sample Quotation (JA-A01)
            </a>
          </div>
        </div>

        <div className={`flex flex-col justify-between rounded-3xl p-8 ${GLASS_PANEL}`}>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Durgapur Growth Corridor
            </span>
            <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
              Durgapur Connectivity &amp; Sales Desk
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              All three Griha Pravesh land developments sit along Durgapur&apos;s airport and NH-19
              growth corridor, with direct sales office appointments in City Centre.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-white" /> Kazi Nazrul Islam Airport (12 mins) &amp; NH-19 (6 mins)
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-white" /> Junction Mall, Mission Hospital &amp; DPS Durgapur nearby
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-white" /> Direct site visit scheduling via showroom sales desk
              </li>
            </ul>
          </div>
          <div className="mt-7">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-white hover:text-obsidian"
            >
              <Plane className="h-3.5 w-3.5" /> Schedule Site Visit
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
