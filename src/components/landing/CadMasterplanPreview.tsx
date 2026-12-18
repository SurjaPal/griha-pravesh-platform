"use client";

import React from "react";
import { TownshipSummary } from "./landingStyles";

/**
 * Monochrome architectural CAD site plan rendered dynamically from live PlotUnit coordinates.
 */
export default function CadMasterplanPreview({ project }: { project: TownshipSummary }) {
  return (
    <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden border-b border-white/10 bg-[#0A0B0F]/75 p-6 backdrop-blur-xl lg:col-span-7 lg:min-h-[380px] lg:border-b-0 lg:border-r">
      <svg
        viewBox="-20 -16 40 32"
        className="h-full max-h-[320px] w-full"
        aria-label={`${project.township.name} architectural site masterplan`}
      >
        <defs>
          <pattern id="cadGrid" width="2" height="2" patternUnits="userSpaceOnUse">
            <path
              d="M 2 0 L 0 0 0 2"
              fill="none"
              stroke="rgba(255,255,255,0.035)"
              strokeWidth="0.06"
            />
          </pattern>
        </defs>

        {/* Architectural CAD Ground Sheet */}
        <rect
          x="-18.5"
          y="-14.5"
          width="37"
          height="29"
          rx="0.9"
          fill="#0D0F14"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="0.12"
        />
        <rect x="-18.5" y="-14.5" width="37" height="29" rx="0.9" fill="url(#cadGrid)" />

        {/* Site Perimeter Property Line (CAD dashed setback) */}
        <rect
          x="-17.2"
          y="-13.6"
          width="34.4"
          height="27.2"
          rx="0.6"
          fill="none"
          stroke="rgba(232,186,93,0.22)"
          strokeWidth="0.08"
          strokeDasharray="0.45 0.3"
        />

        {/* Primary & Cross Paved Boulevards (Hairline Kerbs + Dashed Centerline) */}
        <rect x="-17.1" y="1.05" width="34.2" height="2.7" fill="rgba(255,255,255,0.03)" />
        <line x1="-17.1" y1="1.05" x2="17.1" y2="1.05" stroke="rgba(255,255,255,0.16)" strokeWidth="0.09" />
        <line x1="-17.1" y1="3.75" x2="17.1" y2="3.75" stroke="rgba(255,255,255,0.16)" strokeWidth="0.09" />
        <line x1="-16.5" y1="2.4" x2="16.5" y2="2.4" stroke="rgba(255,255,255,0.12)" strokeWidth="0.06" strokeDasharray="0.55 0.45" />

        <rect x="1.05" y="-13.5" width="2.7" height="27.0" fill="rgba(255,255,255,0.03)" />
        <line x1="1.05" y1="-13.5" x2="1.05" y2="13.5" stroke="rgba(255,255,255,0.16)" strokeWidth="0.09" />
        <line x1="3.75" y1="-13.5" x2="3.75" y2="13.5" stroke="rgba(255,255,255,0.16)" strokeWidth="0.09" />
        <line x1="2.4" y1="-13.0" x2="2.4" y2="13.0" stroke="rgba(255,255,255,0.12)" strokeWidth="0.06" strokeDasharray="0.55 0.45" />

        {/* Intersection Roundabout & Feature Amenity */}
        <circle cx="2.4" cy="2.4" r="0.85" fill="#0D0F14" stroke="rgba(232,186,93,0.38)" strokeWidth="0.09" />
        {project.township.hasPond ? (
          <g>
            <circle cx="-1.5" cy="-2.5" r="2.8" fill="rgba(148,163,184,0.06)" stroke="rgba(186,230,253,0.35)" strokeWidth="0.1" />
            <circle cx="-1.5" cy="-2.5" r="2.1" fill="none" stroke="rgba(186,230,253,0.16)" strokeWidth="0.06" strokeDasharray="0.3 0.25" />
            <text x="-1.5" y="-2.3" textAnchor="middle" fill="rgba(186,230,253,0.75)" fontSize="0.58" letterSpacing="0.08">
              LAKE
            </text>
          </g>
        ) : (
          <g>
            <rect x="-3.4" y="-3.9" width="3.8" height="2.8" rx="0.25" fill="rgba(232,186,93,0.07)" stroke="rgba(232,186,93,0.36)" strokeWidth="0.1" />
            <text x="-1.5" y="-2.35" textAnchor="middle" fill="rgba(246,213,142,0.78)" fontSize="0.5" letterSpacing="0.08">
              CLUB
            </text>
          </g>
        )}

        {/* Live Inventory Plot Parcels */}
        {project.plots.map((p) => {
          const isAvail = p.status === "available";
          const isRes = p.status === "reserved";
          const fill = isAvail
            ? "rgba(255,255,255,0.055)"
            : isRes
              ? "rgba(232,186,93,0.065)"
              : "rgba(255,255,255,0.018)";
          const stroke = isAvail
            ? "rgba(255,255,255,0.32)"
            : isRes
              ? "rgba(232,186,93,0.45)"
              : "rgba(255,255,255,0.1)";
          const textColor = isAvail ? "#F8FAFC" : isRes ? "#F6D58E" : "#71717A";
          const dotColor = isAvail ? "#34D399" : isRes ? "#E8BA5D" : "#52525B";
          const leftX = p.gridX - p.widthUnits / 2;
          const topY = p.gridZ - p.depthUnits / 2;

          return (
            <g key={p.id}>
              <rect
                x={leftX}
                y={topY}
                width={p.widthUnits}
                height={p.depthUnits}
                rx="0.22"
                fill={fill}
                stroke={stroke}
                strokeWidth="0.11"
              />
              <rect
                x={leftX + 0.25}
                y={topY + 0.25}
                width={Math.max(0.4, p.widthUnits - 0.5)}
                height={Math.max(0.4, p.depthUnits - 0.5)}
                rx="0.12"
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="0.05"
              />
              <circle cx={leftX + p.widthUnits - 0.42} cy={topY + 0.42} r="0.16" fill={dotColor} />
              <text
                x={p.gridX}
                y={p.gridZ + 0.26}
                textAnchor="middle"
                fill={textColor}
                fontSize="0.82"
                fontWeight="600"
                letterSpacing="0.03"
              >
                {p.code}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Top Availability Pill + Coordinates */}
      <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-[#0C0D12]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-200 backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        {project.availableCount} of {project.totalPlots} Plots Available
      </div>
      <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/10 bg-[#0C0D12]/75 px-3 py-1 font-mono text-[10px] tracking-wider text-zinc-400 backdrop-blur-md">
        {project.township.coords.lat.toFixed(2)}°N · {project.township.coords.lng.toFixed(2)}°E
      </div>

      {/* Minimal CAD Legend */}
      <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-3.5 rounded-full border border-white/10 bg-[#0C0D12]/80 px-3.5 py-1 text-[10px] font-medium uppercase tracking-wider text-zinc-400 backdrop-blur-md">
        <span className="flex items-center gap-1.5 text-zinc-200">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Available
        </span>
        <span className="flex items-center gap-1.5 text-gold-300">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-400" /> Reserved
        </span>
        <span className="flex items-center gap-1.5 text-zinc-500">
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" /> Sold
        </span>
      </div>
      <div className="pointer-events-none absolute bottom-4 right-4 hidden rounded-full border border-white/10 bg-[#0C0D12]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 backdrop-blur-md sm:block">
        Architectural CAD Site Plan
      </div>
    </div>
  );
}
