"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { TOWNSHIPS } from "@/data/townships";
import { PlotUnit } from "@/types/realestate";
import { ArrowUpRight, Building2, FileText } from "lucide-react";
import CadMasterplanPreview from "./CadMasterplanPreview";
import {
  GLASS_INNER,
  GLASS_PANEL,
  PortfolioFilter,
  TownshipSummary
} from "./landingStyles";

/**
 * Griha Pravesh Durgapur land & villa portfolio showcase with live availability filters,
 * monochrome CAD site plan preview, and sample dynamic PDF brochure links.
 */
export default function PortfolioProjectsSection({ initialPlots }: { initialPlots: PlotUnit[] }) {
  const [portfolioFilter, setPortfolioFilter] = useState<PortfolioFilter>("all");

  const townshipSummaries = useMemo<TownshipSummary[]>(() => {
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
    <section id="projects" className="relative z-10 mx-auto max-w-6xl px-6 py-24">
      <div className="text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
          Griha Pravesh Durgapur Inventory
        </span>
        <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Projects
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
          Three Griha Pravesh land developments across Durgapur backed by live CRM plot data and
          printable RERA PDF quotations.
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

      {/* Featured Project Split Card */}
      {featuredProject && (
        <div
          className={`mt-12 grid grid-cols-1 overflow-hidden rounded-3xl lg:grid-cols-12 ${GLASS_PANEL}`}
        >
          <CadMasterplanPreview project={featuredProject} />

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

      {/* All Townships Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {filteredTownships.map(({ township, totalPlots, availableCount, samplePlotId }) => {
          const openPct = Math.round((availableCount / Math.max(1, totalPlots)) * 100);
          return (
            <div
              key={township.id}
              className={`group flex flex-col justify-between overflow-hidden rounded-3xl p-6 ${GLASS_PANEL}`}
            >
              <div>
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

                <div
                  className={`relative mt-5 overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.06] to-[#0B0B0E]/70 p-4 ${GLASS_INNER}`}
                >
                  <div className="flex items-center justify-between text-[10px] text-zinc-400">
                    <span className="flex items-center gap-1.5 font-mono text-zinc-200">
                      <Building2 className="h-3 w-3 text-gold-300" />
                      {township.totalAcres}
                    </span>
                    <span className="font-mono text-zinc-400">PIN {township.pinCode}</span>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      <span>Inventory Open</span>
                      <span className="font-mono text-zinc-200">{openPct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-gold-400 to-emerald-400"
                        style={{ width: `${openPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {township.highlights.slice(0, 2).map((h) => (
                      <span
                        key={h}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-zinc-300"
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
          );
        })}
      </div>
    </section>
  );
}
