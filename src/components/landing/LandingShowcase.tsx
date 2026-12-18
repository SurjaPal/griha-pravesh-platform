"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { COMPANY_INFO } from "@/data/townships";
import { PlotUnit } from "@/types/realestate";
import {
  ArrowRight,
  ChevronRight,
  Gauge,
  GitFork,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  MonitorSmartphone,
  Phone,
  ShieldCheck,
  SlidersHorizontal
} from "lucide-react";
import InteractiveDemoSection from "./InteractiveDemoSection";
import PortfolioProjectsSection from "./PortfolioProjectsSection";
import {
  CORRIDOR_BADGES,
  GLASS_INNER,
  GLASS_PANEL,
  InventoryStats
} from "./landingStyles";

/**
 * Primary Griha Pravesh Durgapur landing shell composing the twilight glassmorphic hero,
 * embedded Architectural 3D Demo preview, workflow overview, and Durgapur plot portfolio.
 */
export default function LandingShowcase({ initialPlots }: { initialPlots: PlotUnit[] }) {
  const stats = useMemo<InventoryStats>(() => {
    return {
      total: initialPlots.length,
      available: initialPlots.filter((p) => p.status === "available").length,
      reserved: initialPlots.filter((p) => p.status === "reserved").length,
      sold: initialPlots.filter((p) => p.status === "sold").length
    };
  }, [initialPlots]);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-obsidian text-white selection:bg-white selection:text-obsidian">
      {/* Hyperrealistic Soft-Blurred Semi-Transparent Housing Complex Backdrop + Ambient Refraction */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0A0A0C]"
      >
        <Image
          src="/images/hero-residence-backdrop.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="scale-[1.02] object-cover object-center opacity-[0.58] blur-[2px] saturate-[1.1]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0C]/40 via-[#0A0A0C]/25 to-[#0A0A0C]/65" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_28%,rgba(232,186,93,0.1)_0%,rgba(10,10,12,0.18)_55%,rgba(10,10,12,0.7)_100%)]" />
        <div className="absolute -left-32 top-[18%] h-[30rem] w-[30rem] rounded-full bg-gold-400/[0.08] blur-[130px]" />
        <div className="absolute -right-24 top-[36%] h-[32rem] w-[32rem] rounded-full bg-sky-400/[0.07] blur-[140px]" />
        <div className="absolute left-[18%] top-[68%] h-[28rem] w-[28rem] rounded-full bg-amber-400/[0.07] blur-[135px]" />
        <div className="absolute bottom-[4%] right-[12%] h-[24rem] w-[24rem] rounded-full bg-indigo-400/[0.08] blur-[130px]" />
      </div>

      {/* Floating Glass Pill Navbar */}
      <header className="fixed inset-x-0 top-4 z-50 px-4">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border border-white/20 bg-[#14141A]/60 px-4 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl">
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

      {/* Hero Section (Zero Initial WebGL Overhead) */}
      <section className="relative flex min-h-[88vh] flex-col justify-end overflow-hidden pb-12 pt-36">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <svg
            className="h-full w-full opacity-25"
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
          </svg>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0C]/75 via-[#0A0A0C]/25 to-transparent" />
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
            <div className={`group rounded-3xl p-7 ${GLASS_PANEL}`}>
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

            <div className={`group rounded-3xl p-7 ${GLASS_PANEL}`}>
              <span className="inline-block rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-300">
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

            <div className={`group rounded-3xl p-7 ${GLASS_PANEL}`}>
              <span className="inline-block rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-300">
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

      {/* Corridor & Connectivity Strip */}
      <section className="relative z-10 border-y border-white/[0.09] bg-white/[0.02] py-10 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6">
          <div className="text-lg font-bold tracking-tight text-white">Durgapur Corridor</div>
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

      {/* Interactive 3D Demo Showcase & Platform Feature Cards */}
      <InteractiveDemoSection stats={stats} />

      {/* Platform Workflow (01, 02, 03) */}
      <section
        id="how-it-works"
        className="relative z-10 border-t border-white/[0.08] bg-white/[0.015] py-20 backdrop-blur-sm"
      >
        <div className="mx-auto max-w-6xl px-6">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
            Platform Workflow
          </span>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            How It Works
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            Separating Griha Pravesh Durgapur land records from our interactive 3D architecture
            demonstration.
          </p>

          <div className="mt-12 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-11">
            <div className={`rounded-3xl p-7 lg:col-span-3 ${GLASS_PANEL}`}>
              <div className="text-5xl font-extrabold tracking-tight text-white">01</div>
              <div className={`my-6 flex h-20 items-center justify-center rounded-2xl ${GLASS_INNER}`}>
                <MapPin className="h-10 w-10 stroke-[1.5] text-white" />
              </div>
              <span className="inline-block rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-300">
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

            <div className={`rounded-3xl p-7 lg:col-span-3 ${GLASS_PANEL}`}>
              <div className="text-5xl font-extrabold tracking-tight text-white">02</div>
              <div className={`my-6 flex h-20 items-center justify-center rounded-2xl ${GLASS_INNER}`}>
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

            <div className={`rounded-3xl p-7 lg:col-span-3 ${GLASS_PANEL}`}>
              <div className="text-5xl font-extrabold tracking-tight text-white">03</div>
              <div className={`my-6 flex h-20 items-center justify-center rounded-2xl ${GLASS_INNER}`}>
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

      {/* Durgapur Land & Villa Portfolio */}
      <PortfolioProjectsSection initialPlots={initialPlots} />

      {/* Contact & Footer CTA */}
      <footer
        id="contact"
        className="relative z-10 border-t border-white/10 bg-white/[0.02] py-16 backdrop-blur-xl"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div
            className={`grid grid-cols-1 items-center justify-between gap-8 rounded-3xl p-8 lg:grid-cols-12 lg:p-10 ${GLASS_PANEL}`}
          >
            <div className="lg:col-span-7">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-300">
                Private Site Visits &amp; Sales Office
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
                Experience Griha Pravesh in 3D or in person.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">{COMPANY_INFO.address}</p>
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
            <div>
              &copy; {new Date().getFullYear()} {COMPANY_INFO.brandName} Durgapur. All rights
              reserved.
            </div>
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
