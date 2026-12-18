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
import { COMPANY_INFO, TOWNSHIPS } from "@/data/townships";
import { LightingMode, PlotUnit } from "@/types/realestate";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  ChevronRight,
  Compass,
  FileText,
  Gauge,
  GitFork,
  Layers,
  LayoutDashboard,
  Mail,
  MapPin,
  MessageCircle,
  MonitorSmartphone,
  Moon,
  Phone,
  Plane,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Sunset
} from "lucide-react";

type PortfolioFilter = "all" | "airport" | "lakefront" | "city" | "available";

const CORRIDOR_BADGES = [
  { label: "Kazi Nazrul Airport", sub: "12 mins" },
  { label: "NH-19 / GT Road", sub: "6 mins" },
  { label: "Junction Mall", sub: "18 mins" },
  { label: "Mission Hospital", sub: "15 mins" },
  { label: "DPS Durgapur", sub: "14 mins" },
  { label: "WBRERA Registered", sub: "Clear Title" }
];

export default function LandingShowcase({ initialPlots }: { initialPlots: PlotUnit[] }) {
  // Interactive mini-viewer state inside "Interactive 3D Models" bento card (Apartment Reference 3D)
  const [previewBuildingId, setPreviewBuildingId] = useState<string | null>(null);
  const [previewApartmentId, setPreviewApartmentId] = useState<string | null>(null);
  const [previewHovered, setPreviewHovered] = useState<PickingUserData | null>(null);
  const [previewLighting, setPreviewLighting] = useState<LightingMode>("day");
  const [previewPreset, setPreviewPreset] = useState<ApartmentCameraPreset>("courtyard");

  // Portfolio filter state
  const [portfolioFilter, setPortfolioFilter] = useState<PortfolioFilter>("all");

  // Lazy-mount the single interactive 3D WebGL preview near viewport and pause RAF loop off-screen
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

  const stats = useMemo(() => {
    return {
      total: initialPlots.length,
      available: initialPlots.filter((p) => p.status === "available").length,
      reserved: initialPlots.filter((p) => p.status === "reserved").length,
      sold: initialPlots.filter((p) => p.status === "sold").length
    };
  }, [initialPlots]);

  const townshipSummaries = useMemo(() => {
    return TOWNSHIPS.map((t) => {
      const tPlots = initialPlots.filter((p) => p.townshipId === t.id);
      const avail = tPlots.filter((p) => p.status === "available").length;
      const firstAvail = tPlots.find((p) => p.status === "available") || tPlots[0];
      return {
        township: t,
        totalPlots: tPlots.length,
        availableCount: avail,
        samplePlotId: firstAvail?.id || "JA-A01",
        plots: tPlots
      };
    });
  }, [initialPlots]);

  const filteredTownships = useMemo(() => {
    return townshipSummaries.filter((item) => {
      if (portfolioFilter === "all") return true;
      if (portfolioFilter === "airport") return item.township.id === "janapriya-abasan";
      if (portfolioFilter === "lakefront") return item.township.hasPond;
      if (portfolioFilter === "city") return item.township.id === "griha-pravesh-city";
      if (portfolioFilter === "available") return item.availableCount > 0;
      return true;
    });
  }, [townshipSummaries, portfolioFilter]);

  const featuredProject = filteredTownships[0] || townshipSummaries[0];

  return (
    <div className="min-h-screen bg-obsidian text-white selection:bg-white selection:text-obsidian">
      {/* Floating Vinode-style Glass Pill Navbar */}
      <header className="fixed inset-x-0 top-4 z-50 px-4">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border border-white/15 bg-[#141418]/75 px-4 py-2 shadow-glass backdrop-blur-2xl">
          <Link href="/" className="flex items-center gap-2.5 pl-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[11px] font-extrabold tracking-tight text-obsidian">
              GP
            </span>
            <span className="text-sm font-extrabold uppercase tracking-[0.16em] text-white">
              Griha Pravesh
            </span>
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            {[
              { label: "About", href: "#about" },
              { label: "Features", href: "#features" },
              { label: "How It Works", href: "#how-it-works" },
              { label: "Projects", href: "#projects" },
              { label: "Admin CRM", href: "/admin" }
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-300 transition hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/explorer?scene=apartment-reference"
              className="rounded-full bg-white px-5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-obsidian transition hover:bg-zinc-200"
            >
              Launch 3D Demo
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section with Lightweight Static Architectural Backdrop (Zero Initial WebGL Overhead) */}
      <section className="relative flex min-h-[88vh] flex-col justify-end overflow-hidden pb-12 pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[radial-gradient(ellipse_at_72%_28%,rgba(232,186,93,0.18)_0%,rgba(26,20,38,0.62)_42%,#0A0A0C_82%)]"
        >
          {/* Crisp Isometric Architectural Grid & Stylized Residential Silhouettes */}
          <svg
            className="h-full w-full opacity-45"
            viewBox="0 0 1440 820"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <pattern id="archGrid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path
                  d="M 60 0 L 0 0 0 60"
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="1440" height="820" fill="url(#archGrid)" />
            {/* Stylized modern multi-storey residential silhouettes on the right */}
            <g transform="translate(760, 140)" opacity="0.72">
              <rect x="60" y="90" width="260" height="320" rx="6" fill="#15161D" stroke="rgba(255,255,255,0.14)" />
              <rect x="90" y="55" width="200" height="35" rx="4" fill="#1B1C25" stroke="rgba(255,255,255,0.14)" />
              <rect x="355" y="145" width="230" height="265" rx="6" fill="#121319" stroke="rgba(255,255,255,0.12)" />
              <rect x="380" y="112" width="180" height="33" rx="4" fill="#181922" stroke="rgba(255,255,255,0.12)" />
              {/* Warm architectural floor bands & illuminated window slits */}
              {[130, 195, 260, 325].map((yPos, idx) => (
                <g key={idx}>
                  <line x1="60" y1={yPos} x2="320" y2={yPos} stroke="rgba(232,186,93,0.28)" strokeWidth="1.5" />
                  <rect x="85" y={yPos + 14} width="54" height="34" rx="2" fill="rgba(246,213,142,0.22)" />
                  <rect x="158" y={yPos + 14} width="64" height="34" rx="2" fill="rgba(56,189,248,0.14)" />
                  <rect x="242" y={yPos + 14} width="52" height="34" rx="2" fill="rgba(246,213,142,0.18)" />
                </g>
              ))}
              {[180, 240, 300].map((yPos, idx) => (
                <g key={idx}>
                  <line x1="355" y1={yPos} x2="585" y2={yPos} stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
                  <rect x="380" y={yPos + 12} width="52" height="30" rx="2" fill="rgba(246,213,142,0.16)" />
                  <rect x="450" y={yPos + 12} width="48" height="30" rx="2" fill="rgba(255,255,255,0.08)" />
                  <rect x="515" y={yPos + 12} width="46" height="30" rx="2" fill="rgba(246,213,142,0.2)" />
                </g>
              ))}
            </g>
          </svg>
          <div className="absolute inset-0 bg-gradient-to-b from-obsidian/70 via-obsidian/45 to-obsidian" />
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian/92 via-obsidian/60 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300 backdrop-blur-md">
              <ShieldCheck className="h-3.5 w-3.5" /> Griha Pravesh · Durgapur Platform &amp; 3D Arch Demo
            </div>
            <h1 className="text-5xl font-extrabold leading-[1.02] tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl">
              Real estate
              <br />
              sales platform
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              Live plot inventory CRM and RERA PDF quotations for{" "}
              <span className="font-semibold text-white">Griha Pravesh Durgapur</span>, paired with a
              separate interactive{" "}
              <span className="font-semibold text-amber-300">
                3D Apartment Visualization Demo
              </span>{" "}
              (configurable sample architecture).
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/explorer?scene=apartment-reference"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-obsidian transition hover:bg-zinc-200"
              >
                Open 3D Apartment Demo <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/10"
              >
                Durgapur Portfolio
              </a>
            </div>
          </div>

          {/* 3 Value Pillar Cards */}
          <div id="about" className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="group rounded-3xl border border-white/10 bg-[#131317]/90 p-7 backdrop-blur-xl transition hover:border-white/25">
              <span className="inline-block rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300">
                3D Arch Demo
              </span>
              <div className="mt-5 flex items-start gap-3.5">
                <GitFork className="mt-1 h-7 w-7 shrink-0 text-white" />
                <h2 className="text-xl font-bold leading-snug tracking-tight text-white">
                  Building-to-unit inspection
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                Explore the reference apartment demonstration across buildings, isolated floor
                cutaways, recessed glazing, and sample unit layouts.
              </p>
              <Link
                href="/explorer?scene=apartment-reference"
                className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition group-hover:text-gold-300"
              >
                Open Apartment Demo <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="group rounded-3xl border border-white/10 bg-[#131317]/90 p-7 backdrop-blur-xl transition hover:border-white/25">
              <span className="inline-block rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-300">
                Performance
              </span>
              <div className="mt-5 flex items-start gap-3.5">
                <Gauge className="mt-1 h-7 w-7 shrink-0 text-white" />
                <h2 className="text-xl font-bold leading-snug tracking-tight text-white">
                  Instant browser WebGL
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                No pixel streaming or plugins. Persistent Three.js WebGL pauses automatically when
                scrolled off-screen to preserve device battery and GPU.
              </p>
              <a
                href="#interactive-preview"
                className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition group-hover:text-gold-300"
              >
                Try Live 3D Demo <ArrowRight className="h-3 w-3" />
              </a>
            </div>

            <div className="group rounded-3xl border border-white/10 bg-[#131317]/90 p-7 backdrop-blur-xl transition hover:border-white/25">
              <span className="inline-block rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-300">
                Durgapur Platform
              </span>
              <div className="mt-5 flex items-start gap-3.5">
                <MonitorSmartphone className="mt-1 h-7 w-7 shrink-0 text-white" />
                <h2 className="text-xl font-bold leading-snug tracking-tight text-white">
                  Live CRM &amp; RERA PDFs
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                Griha Pravesh Durgapur plot inventory and booking leads stay synced in Executive
                Sales Command with instant sample RERA PDF quotations.
              </p>
              <Link
                href="/admin"
                className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition group-hover:text-gold-300"
              >
                Open Sales Command <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Corridor & Connectivity Strip (Matching "Our Partners") */}
      <section className="border-y border-white/[0.07] bg-[#0D0D10] py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6">
          <div className="text-lg font-bold tracking-tight text-white">
            Durgapur Corridor
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            {CORRIDOR_BADGES.map((item) => (
              <div key={item.label} className="flex items-baseline gap-2 text-zinc-400">
                <span className="text-sm font-semibold tracking-tight text-zinc-300">
                  {item.label}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  {item.sub}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 3D Models Feature Card */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <div
          id="interactive-preview"
          className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-white/10 bg-[#131316] p-7 lg:grid-cols-12 lg:p-11"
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
              inspired by European courtyard architecture and is distinct from Griha Pravesh
              Durgapur land projects below.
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

          {/* Embedded Live 3D Reference Demo Frame with Left Tabular Unit List & Camera Strip */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#09090B] shadow-glass">
              {/* Mini Frame Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#111115] px-4 py-2.5">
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

              {/* Mini 3D Viewport (Single Lazy-Mounted WebGL Context, Paused Off-Screen) */}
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

                {/* Left Floating Tabular Unit Picker */}
                <div className="absolute bottom-14 left-3 top-3 hidden w-56 flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0D0D11]/85 backdrop-blur-xl sm:flex">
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
                            active
                              ? "bg-white/15 text-white"
                              : "text-zinc-300 hover:bg-white/[0.06]"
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

                {/* Bottom Camera Preset Strip */}
                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-[#0D0D11]/85 p-1 backdrop-blur-xl">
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

        {/* 2-Column Feature Grid Row 1 (3D Floor Cutaways + Back Panel) */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#131316] p-8">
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
            <div className="mt-7 flex items-center justify-between rounded-2xl border border-white/10 bg-[#0B0B0E] p-4">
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

          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#131316] p-8">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                Built-In CRM &amp; CMS
              </span>
              <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
                Back panel
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Run the entire sales process from one Executive Sales Command. Update plot statuses
                (Available, Reserved, Sold), manage site-visit leads, and reach buyers on WhatsApp.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] p-3.5 text-center">
                  <div className="text-2xl font-extrabold text-emerald-400">{stats.available}</div>
                  <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Available
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] p-3.5 text-center">
                  <div className="text-2xl font-extrabold text-amber-400">{stats.reserved}</div>
                  <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Reserved
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] p-3.5 text-center">
                  <div className="text-2xl font-extrabold text-rose-400">{stats.sold}</div>
                  <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Sold
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-7 flex items-center justify-between rounded-2xl border border-white/10 bg-[#0B0B0E] p-4">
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

        {/* 2-Column Feature Grid Row 2 (Dynamic PDF + Aerial Connectivity) */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#131316] p-8">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                Personalized Client Brochure
              </span>
              <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
                Dynamic PDF
              </h3>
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

          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#131316] p-8">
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

      {/* How It Works (01, 02, 03) */}
      <section id="how-it-works" className="border-t border-white/[0.07] bg-[#0D0D10] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
            Platform Workflow
          </span>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            How It Works
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            Separating Griha Pravesh Durgapur land records from our interactive 3D architecture demonstration.
          </p>

          <div className="mt-12 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-11">
            {/* Step 01 */}
            <div className="rounded-3xl border border-white/10 bg-[#131317] p-7 lg:col-span-3">
              <div className="text-5xl font-extrabold tracking-tight text-white">01</div>
              <div className="my-6 flex h-20 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <MapPin className="h-10 w-10 stroke-[1.5] text-white" />
              </div>
              <span className="inline-block rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-300">
                Durgapur Inventory
              </span>
              <h3 className="mt-4 text-xl font-bold text-white">Review Townships &amp; Plots</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-zinc-400">
                <li>&bull; Compare 3 Durgapur land developments</li>
                <li>&bull; Inspect 2D masterplan plot availability</li>
                <li>&bull; Check location, RERA ref &amp; possession</li>
              </ul>
            </div>

            <div className="hidden items-center justify-center text-zinc-500 lg:flex">
              <ChevronRight className="h-6 w-6" />
            </div>

            {/* Step 02 */}
            <div className="rounded-3xl border border-white/10 bg-[#131317] p-7 lg:col-span-3">
              <div className="text-5xl font-extrabold tracking-tight text-white">02</div>
              <div className="my-6 flex h-20 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <Layers className="h-10 w-10 stroke-[1.5] text-white" />
              </div>
              <span className="inline-block rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300">
                Reference Demo
              </span>
              <h3 className="mt-4 text-xl font-bold text-white">Explore 3D Apartment Demo</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-zinc-400">
                <li>&bull; Orbit 3 modular residential buildings</li>
                <li>&bull; Isolate storeys to inspect floor cutaways</li>
                <li>&bull; Preview Day, Sunset &amp; Night lighting</li>
              </ul>
            </div>

            <div className="hidden items-center justify-center text-zinc-500 lg:flex">
              <ChevronRight className="h-6 w-6" />
            </div>

            {/* Step 03 */}
            <div className="rounded-3xl border border-white/10 bg-[#131317] p-7 lg:col-span-3">
              <div className="text-5xl font-extrabold tracking-tight text-white">03</div>
              <div className="my-6 flex h-20 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                <SlidersHorizontal className="h-10 w-10 stroke-[1.5] text-white" />
              </div>
              <span className="inline-block rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-300">
                Quotes &amp; CRM
              </span>
              <h3 className="mt-4 text-xl font-bold text-white">Quote &amp; Sales Command</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-zinc-400">
                <li>&bull; Generate printable plot PDF quotations</li>
                <li>&bull; Manage plot statuses in Executive CRM</li>
                <li>&bull; Connect directly via WhatsApp Sales</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio / Projects Showcase (Griha Pravesh Durgapur Real-Estate Inventory) */}
      <section id="projects" className="mx-auto max-w-6xl px-6 py-24">
        <div className="text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
            Griha Pravesh Durgapur Inventory
          </span>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Projects
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
            Three Griha Pravesh land developments across Durgapur backed by live CRM plot data
            and printable RERA PDF quotations.
          </p>

          {/* Portfolio Filter Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {(
              [
                { id: "all", label: "All Projects" },
                { id: "airport", label: "Airport Corridor" },
                { id: "lakefront", label: "Lakefront" },
                { id: "city", label: "City Centre" },
                { id: "available", label: "Available Plots" }
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setPortfolioFilter(f.id)}
                className={`rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] transition ${
                  portfolioFilter === f.id
                    ? "bg-white text-obsidian"
                    : "border border-white/15 bg-white/[0.03] text-zinc-300 hover:border-white/30 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Project Split Card (Data-Driven Site Blueprint Preview — Zero Extra WebGL Context) */}
        {featuredProject && (
          <div className="mt-12 grid grid-cols-1 overflow-hidden rounded-3xl border border-white/10 bg-[#131316] lg:grid-cols-12">
            <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden border-b border-white/10 bg-[#0B0B0E] p-6 lg:col-span-7 lg:min-h-[360px] lg:border-b-0 lg:border-r">
              <svg
                viewBox="-20 -16 40 32"
                className="h-full max-h-[300px] w-full"
                aria-label={`${featuredProject.township.name} live masterplan layout`}
              >
                {/* Township boundary & roads */}
                <rect x="-17" y="-14" width="34" height="28" rx="1.2" fill="#131F19" stroke="rgba(255,255,255,0.14)" strokeWidth="0.25" />
                <rect x="-16.8" y="1.0" width="33.6" height="2.8" fill="#1F242D" />
                <rect x="1.0" y="-13.8" width="2.8" height="27.6" fill="#1F242D" />
                {/* Pond or Clubhouse */}
                {featuredProject.township.hasPond ? (
                  <circle cx="-1.5" cy="-2.5" r="3.2" fill="rgba(14,165,233,0.35)" stroke="#38BDF8" strokeWidth="0.2" />
                ) : (
                  <rect x="-3.6" y="-4.1" width="4.2" height="3.2" rx="0.3" fill="rgba(232,186,93,0.28)" stroke="#E8BA5D" strokeWidth="0.2" />
                )}
                {/* Live Inventory Plot Pads */}
                {featuredProject.plots.map((p) => {
                  const fill =
                    p.status === "available"
                      ? "rgba(16,185,129,0.35)"
                      : p.status === "reserved"
                        ? "rgba(245,158,11,0.35)"
                        : "rgba(239,68,68,0.3)";
                  const stroke =
                    p.status === "available"
                      ? "#10B981"
                      : p.status === "reserved"
                        ? "#F59E0B"
                        : "#EF4444";
                  return (
                    <g key={p.id}>
                      <rect
                        x={p.gridX - p.widthUnits / 2}
                        y={p.gridZ - p.depthUnits / 2}
                        width={p.widthUnits}
                        height={p.depthUnits}
                        rx="0.25"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth="0.18"
                      />
                      <text
                        x={p.gridX}
                        y={p.gridZ + 0.35}
                        textAnchor="middle"
                        fill="#F8FAFC"
                        fontSize="0.95"
                        fontWeight="700"
                      >
                        {p.code}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-obsidian/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {featuredProject.availableCount} of {featuredProject.totalPlots} Plots Available
              </div>
              <div className="pointer-events-none absolute bottom-4 right-4 rounded-full border border-white/10 bg-obsidian/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Live Masterplan Blueprint
              </div>
            </div>

            <div className="flex flex-col justify-between p-8 lg:col-span-5">
              <div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
                    2D Masterplan
                  </span>
                  <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
                    Dynamic PDF
                  </span>
                  <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
                    Live CRM
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-white">
                  {featuredProject.township.name}
                </h3>

                <div className="mt-5 grid grid-cols-2 gap-4 border-y border-white/10 py-4">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                      Location
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {featuredProject.township.location}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                      Price Range
                    </div>
                    <div className="mt-1 text-sm font-semibold text-gold-300">
                      {featuredProject.township.priceRange}
                    </div>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-zinc-400">
                  {featuredProject.township.tagline}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={`/api/brochure/${featuredProject.samplePlotId}?villa=3bhk-duplex`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-obsidian transition hover:bg-zinc-200"
                >
                  Sample Plot PDF <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/explorer?scene=apartment-reference"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-white/10"
                >
                  View 3D Arch Demo
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* All Townships Grid (Matching Frame 13 & Frame 15) */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {filteredTownships.map(({ township, totalPlots, availableCount, samplePlotId }) => (
            <div
              key={township.id}
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#131316] p-6 transition hover:border-white/25"
            >
              <div>
                {/* Tags */}
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
                    Land Plots
                  </span>
                  <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
                    Dynamic PDF
                  </span>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                    {availableCount}/{totalPlots} Open
                  </span>
                </div>

                {/* Stylized Browser Preview Card */}
                <div className="relative mt-5 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#1C1C22] to-[#0B0B0E] p-4">
                  <div className="flex items-center justify-between text-[10px] text-zinc-400">
                    <span className="flex items-center gap-1.5 font-mono">
                      <Building2 className="h-3 w-3 text-gold-300" />
                      {township.totalAcres}
                    </span>
                    <span>PIN {township.pinCode}</span>
                  </div>
                  <div className="mt-4 grid grid-cols-4 gap-1.5">
                    {Array.from({ length: 8 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-5 rounded border border-white/10"
                        style={{
                          backgroundColor:
                            idx % 3 === 0
                              ? `${township.accentColor}30`
                              : "rgba(255,255,255,0.03)"
                        }}
                      />
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {township.highlights.slice(0, 2).map((h) => (
                      <span
                        key={h}
                        className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] text-zinc-300"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>

                <h3 className="mt-5 text-xl font-extrabold tracking-tight text-white">
                  {township.name}
                </h3>

                <div className="mt-4 grid grid-cols-2 gap-3 border-y border-white/10 py-3">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                      Location
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-white">
                      {township.location}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                      Possession
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-zinc-200">
                      {township.possession}
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-zinc-400">{township.tagline}</p>
              </div>

              <div className="mt-6 flex items-center gap-2">
                <a
                  href={`/api/brochure/${samplePlotId}?villa=plot-only`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/20 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition group-hover:border-white group-hover:bg-white group-hover:text-obsidian"
                >
                  <FileText className="h-3.5 w-3.5" /> Sample Plot PDF
                </a>
                <Link
                  href="/explorer?scene=apartment-reference"
                  title="Open 3D Apartment Visualization Demo"
                  className="rounded-full border border-white/15 px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-wider text-zinc-300 transition hover:border-white/40 hover:text-white"
                >
                  3D Demo
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Footer CTA */}
      <footer id="contact" className="border-t border-white/10 bg-[#0D0D10] py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 items-center justify-between gap-8 rounded-3xl border border-white/10 bg-[#131317] p-8 lg:grid-cols-12 lg:p-10">
            <div className="lg:col-span-7">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-300">
                Private Site Visits &amp; Sales Office
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
                Experience Griha Pravesh in 3D or in person.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {COMPANY_INFO.address}
              </p>
              <div className="mt-5 flex flex-wrap gap-5 text-xs text-zinc-300">
                <a
                  href={`tel:${COMPANY_INFO.phoneDisplay.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-2 hover:text-white"
                >
                  <Phone className="h-3.5 w-3.5 text-gold-300" /> {COMPANY_INFO.phoneDisplay}
                </a>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="inline-flex items-center gap-2 hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5 text-gold-300" /> {COMPANY_INFO.email}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <Link
                href="/explorer?scene=apartment-reference"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-obsidian transition hover:bg-zinc-200"
              >
                Launch 3D Demo
              </Link>
              <a
                href={`https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(
                  "Namaste Griha Pravesh team, I would like to schedule a site visit and 3D walkthrough."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-emerald-300 transition hover:bg-emerald-500/25"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Sales
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500">
            <div>&copy; {new Date().getFullYear()} {COMPANY_INFO.brandName} Durgapur. All rights reserved.</div>
            <div className="flex items-center gap-5">
              <Link href="/explorer?scene=apartment-reference" className="hover:text-zinc-300">
                3D Apartment Demo
              </Link>
              <Link href="/admin" className="hover:text-zinc-300">
                Executive Sales Command
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
