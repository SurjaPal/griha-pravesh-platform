"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { LightingMode } from "@/types/realestate";
import { DEMO_APARTMENT_BUILDINGS, DEMO_APARTMENTS } from "./ApartmentDemoData";
import ApartmentReferenceScene3D from "./ApartmentReferenceScene3D";
import {
  ApartmentCameraPreset,
  ApartmentStatus,
  ApartmentUnit,
  PickingUserData
} from "./ApartmentSceneTypes";
import {
  ArrowLeft,
  Building2,
  Camera,
  ChevronRight,
  Eye,
  Heart,
  Layers,
  LayoutDashboard,
  ListFilter,
  Moon,
  Sparkles,
  Sun,
  Sunset,
  X
} from "lucide-react";

export default function ApartmentReferenceExplorer() {
  const [lighting, setLighting] = useState<LightingMode>("day");
  const [cameraPreset, setCameraPreset] = useState<ApartmentCameraPreset>("courtyard");

  // Hierarchical Selection State: Development -> Building -> Floor -> Apartment
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [isolateFloor, setIsolateFloor] = useState<boolean>(false);
  const [selectedApartmentId, setSelectedApartmentId] = useState<string | null>(null);
  const [hoveredTarget, setHoveredTarget] = useState<PickingUserData | null>(null);

  // Filters & Favorites
  const [statusFilter, setStatusFilter] = useState<"all" | ApartmentStatus>("all");
  const [roomsFilter, setRoomsFilter] = useState<"all" | number>("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [showMobileList, setShowMobileList] = useState(false);

  const selectedBuilding = useMemo(
    () => DEMO_APARTMENT_BUILDINGS.find((b) => b.id === selectedBuildingId) || null,
    [selectedBuildingId]
  );

  const selectedApartment = useMemo(
    () => DEMO_APARTMENTS.find((a) => a.id === selectedApartmentId) || null,
    [selectedApartmentId]
  );

  const hoveredApartment = useMemo(() => {
    if (!hoveredTarget?.apartmentId) return null;
    return DEMO_APARTMENTS.find((a) => a.id === hoveredTarget.apartmentId) || null;
  }, [hoveredTarget]);

  const filteredApartments = useMemo(() => {
    return DEMO_APARTMENTS.filter((apt) => {
      if (selectedBuildingId && apt.buildingId !== selectedBuildingId) return false;
      if (selectedFloor !== null && apt.floorNumber !== selectedFloor) return false;
      if (statusFilter !== "all" && apt.status !== statusFilter) return false;
      if (roomsFilter !== "all" && apt.rooms !== roomsFilter) return false;
      if (favoritesOnly && !favorites[apt.id]) return false;
      return true;
    });
  }, [
    selectedBuildingId,
    selectedFloor,
    statusFilter,
    roomsFilter,
    favoritesOnly,
    favorites
  ]);

  const stats = useMemo(() => {
    const scope = selectedBuildingId
      ? DEMO_APARTMENTS.filter((a) => a.buildingId === selectedBuildingId)
      : DEMO_APARTMENTS;
    return {
      total: scope.length,
      available: scope.filter((a) => a.status === "available").length,
      reserved: scope.filter((a) => a.status === "reserved").length,
      leased: scope.filter((a) => a.status === "leased").length
    };
  }, [selectedBuildingId]);

  const availableFloorNumbers = useMemo(() => {
    const maxFloors = selectedBuilding
      ? selectedBuilding.floors
      : Math.max(...DEMO_APARTMENT_BUILDINGS.map((b) => b.floors));
    return Array.from({ length: maxFloors }, (_, i) => i);
  }, [selectedBuilding]);

  const handle3DSelect = (target: PickingUserData | null) => {
    if (!target) return;
    setSelectedBuildingId(target.buildingId);
    if (typeof target.floorNumber === "number") {
      setSelectedFloor(target.floorNumber);
    }
    if (target.apartmentId) {
      setSelectedApartmentId(target.apartmentId);
    } else {
      setSelectedApartmentId(null);
    }
  };

  const handleSelectBuilding = (buildingId: string | null) => {
    setSelectedBuildingId(buildingId);
    setSelectedFloor(null);
    setSelectedApartmentId(null);
    if (!buildingId) {
      setIsolateFloor(false);
    }
  };

  const handleSelectFloor = (floorNum: number | null) => {
    setSelectedFloor(floorNum);
    setSelectedApartmentId(null);
    if (floorNum === null) {
      setIsolateFloor(false);
    } else if (!selectedBuildingId) {
      setSelectedBuildingId(DEMO_APARTMENT_BUILDINGS[0].id);
    }
  };

  const handleSelectApartment = (apt: ApartmentUnit) => {
    setSelectedBuildingId(apt.buildingId);
    setSelectedFloor(apt.floorNumber);
    setSelectedApartmentId(apt.id);
    setShowMobileList(false);
  };

  const handlePresetClick = (preset: ApartmentCameraPreset) => {
    setSelectedApartmentId(null);
    setSelectedFloor(null);
    setSelectedBuildingId(null);
    setIsolateFloor(false);
    setCameraPreset(preset);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-obsidian text-white">
      {/* Persistent High-Detail Multi-Building 3D Scene */}
      <ApartmentReferenceScene3D
        buildings={DEMO_APARTMENT_BUILDINGS}
        apartments={DEMO_APARTMENTS}
        lighting={lighting}
        cameraPreset={cameraPreset}
        selectedBuildingId={selectedBuildingId}
        selectedFloor={selectedFloor}
        isolateFloor={isolateFloor}
        selectedApartmentId={selectedApartmentId}
        hoveredTarget={hoveredTarget}
        onSelectTarget={handle3DSelect}
        onHoverTarget={setHoveredTarget}
      />

      {/* Top Floating Pill Navbar (Stacked non-overlapping flow on mobile, single row on desktop) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-2 px-2.5 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="pointer-events-auto flex min-w-0 items-center gap-2 rounded-full border border-white/15 bg-[#121216]/90 p-1 pr-2.5 shadow-glass backdrop-blur-2xl sm:p-1.5 sm:pr-4">
            <Link
              href="/"
              aria-label="Back to Overview"
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-200 transition hover:bg-white hover:text-obsidian sm:px-3"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Overview</span>
            </Link>
            <div className="min-w-0 pl-0.5 sm:pl-1">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-white sm:gap-2 sm:text-xs sm:tracking-[0.14em]">
                <span className="truncate">Griha Pravesh</span>
                <span className="shrink-0 rounded-full border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 sm:hidden">
                  DEMO
                </span>
                <span className="hidden shrink-0 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[9px] font-bold text-amber-300 sm:inline-flex">
                  DEMO / REFERENCE MODEL
                </span>
              </div>
              <div className="hidden truncate text-[10px] text-zinc-400 sm:block">
                Interactive Apartment Visualization Demo (Configurable Sample)
              </div>
            </div>
          </div>

          {/* Center Building Quick-Focus Pill */}
          <div className="pointer-events-auto hidden shrink-0 items-center gap-1 rounded-full border border-white/15 bg-[#121216]/85 p-1 shadow-glass backdrop-blur-2xl xl:flex">
            <button
              onClick={() => handleSelectBuilding(null)}
              className={`rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider transition ${
                selectedBuildingId === null
                  ? "bg-white text-obsidian"
                  : "text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              All Buildings
            </button>
            {DEMO_APARTMENT_BUILDINGS.map((b, idx) => (
              <button
                key={b.id}
                onClick={() => handleSelectBuilding(b.id)}
                className={`rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider transition ${
                  selectedBuildingId === b.id
                    ? "bg-white text-obsidian"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                Building {idx === 0 ? "A" : idx === 1 ? "B" : "C"}
              </button>
            ))}
          </div>

          {/* Lighting & Admin CRM Controls */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-[#14141A]/95 p-1 shadow-glass backdrop-blur-2xl sm:gap-1.5 sm:p-1.5">
            {(
              [
                { id: "day", label: "Day", icon: Sun, activeCls: "bg-amber-300 text-zinc-950" },
                { id: "sunset", label: "Sunset", icon: Sunset, activeCls: "bg-orange-400 text-zinc-950" },
                { id: "night", label: "Night", icon: Moon, activeCls: "bg-sky-400 text-zinc-950" }
              ] as const
            ).map(({ id, label, icon: Icon, activeCls }) => {
              const isActive = lighting === id;
              return (
                <button
                  key={id}
                  onClick={() => setLighting(id)}
                  aria-label={`${label} lighting`}
                  aria-pressed={isActive}
                  className={`flex items-center gap-1.5 rounded-full p-1.5 text-[11px] font-bold uppercase tracking-wider sm:px-3 sm:py-1.5 ${
                    isActive
                      ? activeCls
                      : "bg-transparent text-zinc-100 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{label}</span>
                </button>
              );
            })}
            <div className="mx-0.5 h-4 w-px bg-white/15" />
            <Link
              href="/admin"
              aria-label="Sales CRM"
              className="flex items-center gap-1.5 rounded-full bg-white p-1.5 text-[11px] font-bold uppercase tracking-wider text-obsidian transition hover:bg-zinc-200 sm:px-3.5 sm:py-1.5"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sales CRM</span>
            </Link>
          </div>
        </div>

        {/* Mobile Secondary Toolbar Row (Never overlaps top header) */}
        <div className="flex items-center justify-between gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setShowMobileList((v) => !v)}
            aria-expanded={showMobileList}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121216]/90 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-glass backdrop-blur-xl"
          >
            <ListFilter className="h-3.5 w-3.5 text-gold-300" />
            <span>Apartments ({filteredApartments.length})</span>
          </button>

          {selectedBuilding && (
            <button
              type="button"
              onClick={() => handleSelectBuilding(null)}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-[#121216]/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gold-300 shadow-glass backdrop-blur-xl"
            >
              <span>
                {selectedBuilding.name.split("—")[0].trim()}
                {selectedFloor !== null ? ` · ${selectedFloor === 0 ? "GF" : `F${selectedFloor}`}` : ""}
              </span>
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </header>

      {/* Mobile Sheet Backdrop */}
      {showMobileList && (
        <button
          type="button"
          aria-label="Close apartment list"
          onClick={() => setShowMobileList(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* Hierarchical Building -> Floor -> Apartment Inventory Drawer (Bottom sheet on <lg, left sidebar on lg+) */}
      <aside
        className={`fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 max-h-[72dvh] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#111115]/95 shadow-glass backdrop-blur-2xl lg:inset-x-auto lg:bottom-5 lg:left-6 lg:top-20 lg:z-20 lg:flex lg:max-h-none lg:w-[21.5rem] lg:bg-[#111115]/90 ${
          showMobileList ? "flex" : "hidden"
        }`}
      >
        {/* Header & Demo Disclaimer */}
        <div className="shrink-0 border-b border-white/10 p-3.5 sm:p-4">
          <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/20 lg:hidden" />
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3 w-3" /> Demo Reference Data
            </span>
            <button
              type="button"
              aria-label="Close apartments panel"
              onClick={() => setShowMobileList(false)}
              className="rounded-full border border-white/10 bg-white/5 p-1.5 text-zinc-300 hover:bg-white/15 hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Hierarchy Breadcrumb */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1 text-[11px] font-semibold text-zinc-400">
            <button
              onClick={() => handleSelectBuilding(null)}
              className={`hover:text-white ${!selectedBuildingId ? "text-white" : ""}`}
            >
              Development
            </button>
            {selectedBuilding && (
              <>
                <ChevronRight className="h-3 w-3" />
                <button
                  onClick={() => handleSelectFloor(null)}
                  className={`hover:text-white ${selectedFloor === null ? "text-gold-300" : ""}`}
                >
                  {selectedBuilding.name.split("—")[0].trim()}
                </button>
              </>
            )}
            {selectedFloor !== null && (
              <>
                <ChevronRight className="h-3 w-3" />
                <button
                  onClick={() => setSelectedApartmentId(null)}
                  className={`hover:text-white ${!selectedApartment ? "text-gold-300" : ""}`}
                >
                  {selectedFloor === 0 ? "Ground" : `Floor ${selectedFloor}`}
                </button>
              </>
            )}
            {selectedApartment && (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className="text-sky-300">{selectedApartment.code}</span>
              </>
            )}
          </div>

          {/* Availability Summary */}
          <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#0A0A0C] p-2 text-center">
            <div>
              <div className="text-sm font-extrabold text-emerald-400">{stats.available}</div>
              <div className="text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
                Available
              </div>
            </div>
            <div>
              <div className="text-sm font-extrabold text-amber-400">{stats.reserved}</div>
              <div className="text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
                Reserved
              </div>
            </div>
            <div>
              <div className="text-sm font-extrabold text-rose-400">{stats.leased}</div>
              <div className="text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
                Leased
              </div>
            </div>
          </div>
        </div>

        {/* Building & Floor Selectors + Isolation Toggle */}
        <div className="space-y-3 border-b border-white/10 p-4">
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
              <Building2 className="h-3 w-3" /> Building
            </div>
            <div className="grid grid-cols-4 gap-1">
              <button
                onClick={() => handleSelectBuilding(null)}
                className={`rounded-lg py-1.5 text-[10px] font-bold uppercase transition ${
                  selectedBuildingId === null
                    ? "bg-white text-obsidian"
                    : "border border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white"
                }`}
              >
                All
              </button>
              {DEMO_APARTMENT_BUILDINGS.map((b, idx) => (
                <button
                  key={b.id}
                  onClick={() => handleSelectBuilding(b.id)}
                  className={`rounded-lg py-1.5 text-[10px] font-bold uppercase transition ${
                    selectedBuildingId === b.id
                      ? "bg-white text-obsidian"
                      : "border border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white"
                  }`}
                >
                  Bldg {idx === 0 ? "A" : idx === 1 ? "B" : "C"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Layers className="h-3 w-3" /> Floor Selection
              </span>
              {selectedFloor !== null && (
                <button
                  onClick={() => setIsolateFloor((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase transition ${
                    isolateFloor
                      ? "bg-sky-400 text-obsidian"
                      : "border border-white/20 text-zinc-300 hover:border-white/40"
                  }`}
                >
                  <Eye className="h-2.5 w-2.5" />
                  {isolateFloor ? "Isolated" : "Isolate Floor"}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              <button
                onClick={() => handleSelectFloor(null)}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase transition ${
                  selectedFloor === null
                    ? "bg-white text-obsidian"
                    : "border border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white"
                }`}
              >
                All
              </button>
              {availableFloorNumbers.map((fn) => (
                <button
                  key={fn}
                  onClick={() => handleSelectFloor(fn)}
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase transition ${
                    selectedFloor === fn
                      ? "bg-gold-400 text-obsidian"
                      : "border border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white"
                  }`}
                >
                  {fn === 0 ? "GF" : `F${fn}`}
                </button>
              ))}
            </div>
          </div>

          {/* Apartment Filters */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | ApartmentStatus)}
              className="flex-1 rounded-xl border border-white/10 bg-[#0A0A0C] px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 outline-none"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="leased">Leased</option>
            </select>
            <select
              value={String(roomsFilter)}
              onChange={(e) =>
                setRoomsFilter(e.target.value === "all" ? "all" : Number(e.target.value))
              }
              className="flex-1 rounded-xl border border-white/10 bg-[#0A0A0C] px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 outline-none"
            >
              <option value="all">All Rooms</option>
              <option value="2.5">2.5 Rooms</option>
              <option value="3.5">3.5 Rooms</option>
              <option value="4.5">4.5 Rooms</option>
            </select>
            <button
              onClick={() => setFavoritesOnly((v) => !v)}
              title="Filter saved favorites"
              className={`rounded-xl border p-1.5 transition ${
                favoritesOnly
                  ? "border-rose-400 bg-rose-500/20 text-rose-300"
                  : "border-white/10 bg-[#0A0A0C] text-zinc-400 hover:text-white"
              }`}
            >
              <Heart className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Unit Table Header */}
        <div className="grid grid-cols-12 border-b border-white/10 bg-[#0A0A0C]/60 px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-zinc-500">
          <span className="col-span-4">Unit</span>
          <span className="col-span-2">Flr</span>
          <span className="col-span-3">Area</span>
          <span className="col-span-3 text-right">Demo CHF</span>
        </div>

        {/* Scrollable Apartment Unit Rows */}
        <div className="flex-1 divide-y divide-white/[0.06] overflow-y-auto">
          {filteredApartments.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-500">
              No apartments match the active filters.
            </div>
          ) : (
            filteredApartments.map((apt) => {
              const isSelected = selectedApartmentId === apt.id;
              return (
                <button
                  key={apt.id}
                  onClick={() => handleSelectApartment(apt)}
                  onMouseEnter={() =>
                    setHoveredTarget({
                      kind: "apartment",
                      buildingId: apt.buildingId,
                      floorNumber: apt.floorNumber,
                      apartmentId: apt.id
                    })
                  }
                  onMouseLeave={() => setHoveredTarget(null)}
                  className={`grid w-full grid-cols-12 items-center px-4 py-2.5 text-left text-xs transition ${
                    isSelected
                      ? "bg-white/15 text-white"
                      : "text-zinc-300 hover:bg-white/[0.06]"
                  }`}
                >
                  <span className="col-span-4 flex items-center gap-1.5 font-mono font-bold">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        apt.status === "available"
                          ? "bg-emerald-400"
                          : apt.status === "reserved"
                            ? "bg-amber-400"
                            : "bg-rose-400"
                      }`}
                    />
                    {apt.code}
                  </span>
                  <span className="col-span-2 text-[11px] text-zinc-400">
                    {apt.floorNumber === 0 ? "GF" : `F${apt.floorNumber}`}
                  </span>
                  <span className="col-span-3 text-[11px] text-zinc-300">{apt.areaSqM} m²</span>
                  <span className="col-span-3 text-right font-semibold text-gold-300">
                    {apt.demoMonthlyChf.toLocaleString()}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="border-t border-white/10 bg-[#0A0A0C]/70 px-4 py-2 text-[10px] text-zinc-400">
          Orbit: Drag &bull; Pan: Right-drag &bull; Click any facade bay or balcony
        </div>
      </aside>

      {/* Hover Tooltip Pill */}
      {hoveredApartment && hoveredApartment.id !== selectedApartmentId && (
        <div className="pointer-events-none fixed left-1/2 top-20 z-30 hidden -translate-x-1/2 rounded-full border border-white/20 bg-[#121216]/90 px-4 py-2 shadow-glass backdrop-blur-xl sm:block">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono font-bold text-gold-300">{hoveredApartment.code}</span>
            <span className="text-zinc-200">
              {hoveredApartment.rooms} Rm &bull; {hoveredApartment.areaSqM} m² +{" "}
              {hoveredApartment.balconySqM} m² Balcony
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
              {hoveredApartment.status} (Demo)
            </span>
          </div>
        </div>
      )}

      {/* Bottom Camera Presets (Hidden on mobile while drawer sheet is open so controls never collide) */}
      {!selectedApartment && (
        <div
          className={`fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-20 flex max-w-[calc(100vw-1rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-[#121216]/90 p-1 shadow-glass backdrop-blur-2xl sm:bottom-5 sm:p-1.5 lg:left-[calc(50%+11rem)] ${
            showMobileList ? "hidden lg:flex" : "flex"
          }`}
        >
          <span className="hidden shrink-0 items-center gap-1 pl-2.5 pr-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400 sm:flex">
            <Camera className="h-3 w-3" /> Views
          </span>
          {(
            [
              { id: "courtyard", label: "Courtyard" },
              { id: "aerial", label: "Aerial" },
              { id: "street", label: "Street" },
              { id: "facade", label: "Facade" },
              { id: "topdown", label: "Top Plan" }
            ] as const
          ).map((cam) => (
            <button
              key={cam.id}
              onClick={() => handlePresetClick(cam.id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition sm:px-3.5 sm:text-[11px] ${
                !selectedBuildingId && cameraPreset === cam.id
                  ? "bg-white text-obsidian"
                  : "text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {cam.label}
            </button>
          ))}
        </div>
      )}

      {/* Building Information Card (when building selected without specific apartment) */}
      {selectedBuilding && !selectedApartment && !showMobileList && (
        <div className="fixed inset-x-2.5 bottom-16 z-20 max-h-[38dvh] overflow-y-auto rounded-3xl border border-white/15 bg-[#121216]/95 p-4 shadow-glass backdrop-blur-2xl sm:inset-x-auto sm:bottom-20 sm:right-6 sm:z-30 sm:max-h-none sm:w-80 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-gold-300">
                Selected Building (Demo)
              </span>
              <h2 className="mt-0.5 text-base font-extrabold text-white">
                {selectedBuilding.name}
              </h2>
            </div>
            <button
              onClick={() => handleSelectBuilding(null)}
              className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            {selectedBuilding.description}
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-[#0A0A0C] p-2.5 text-center text-xs">
            <div>
              <div className="font-bold text-white">{selectedBuilding.floors}</div>
              <div className="text-[9px] uppercase text-zinc-500">Storeys</div>
            </div>
            <div>
              <div className="font-bold text-white">
                {selectedBuilding.width}×{selectedBuilding.depth}m
              </div>
              <div className="text-[9px] uppercase text-zinc-500">Config Size</div>
            </div>
            <div>
              <div className="font-bold text-emerald-400">{stats.available}</div>
              <div className="text-[9px] uppercase text-zinc-500">Open</div>
            </div>
          </div>
          <div className="mt-3 text-[11px] text-zinc-400">
            Select a floor above or click any facade/balcony bay in 3D to inspect an apartment.
          </div>
        </div>
      )}

      {/* Selected Apartment Information Panel */}
      {selectedApartment && !showMobileList && (
        <div className="fixed inset-x-2.5 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 max-h-[62dvh] overflow-y-auto rounded-3xl border border-white/20 bg-[#121216]/95 p-4 shadow-glass backdrop-blur-2xl sm:inset-x-4 sm:bottom-4 sm:p-5 lg:left-[24rem] lg:right-6 lg:max-h-none">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white px-3 py-0.5 font-mono text-xs font-extrabold text-obsidian">
                  Unit {selectedApartment.code}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-gold-300">
                  {selectedApartment.buildingName} &bull;{" "}
                  {selectedApartment.floorNumber === 0
                    ? "Ground Floor"
                    : `Floor ${selectedApartment.floorNumber}`}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    selectedApartment.status === "available"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : selectedApartment.status === "reserved"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-rose-500/20 text-rose-300"
                  }`}
                >
                  {selectedApartment.status}
                </span>
                <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                  DEMO DATA
                </span>
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                {selectedApartment.highlights.map((h) => (
                  <span
                    key={h}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-300"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleFavorite(selectedApartment.id)}
                className={`rounded-full border p-2 transition ${
                  favorites[selectedApartment.id]
                    ? "border-rose-400 bg-rose-500/20 text-rose-300"
                    : "border-white/15 text-zinc-300 hover:bg-white/10"
                }`}
                title="Save to favorites"
              >
                <Heart className="h-4 w-4" />
              </button>
              <button
                onClick={() => setSelectedApartmentId(null)}
                className="rounded-full border border-white/15 p-2 text-zinc-300 hover:bg-white/10 hover:text-white"
                title="Close apartment details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 sm:grid-cols-5">
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0C] p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">Layout</div>
              <div className="mt-0.5 text-base font-extrabold text-white">
                {selectedApartment.rooms} Rooms
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0C] p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">Living Area</div>
              <div className="mt-0.5 text-base font-extrabold text-white">
                {selectedApartment.areaSqM} m²
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0C] p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Balcony / Terrace
              </div>
              <div className="mt-0.5 text-base font-extrabold text-white">
                {selectedApartment.balconySqM} m²
                {selectedApartment.gardenSqM > 0 ? ` + ${selectedApartment.gardenSqM} m² Garden` : ""}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0C] p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">Orientation</div>
              <div className="mt-0.5 text-base font-extrabold text-white">
                {selectedApartment.orientation}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0C] p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Sample Rent (Demo)
              </div>
              <div className="mt-0.5 text-base font-extrabold text-gold-300">
                CHF {selectedApartment.demoMonthlyChf.toLocaleString()}/mo
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setIsolateFloor((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-wider transition ${
                  isolateFloor
                    ? "bg-sky-400 text-obsidian"
                    : "border border-white/20 bg-white/[0.06] text-white hover:bg-white/10"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                {isolateFloor ? "Exit Floor Isolation" : "Isolate This Floor"}
              </button>
              <button
                onClick={() => setSelectedApartmentId(null)}
                className="rounded-full border border-white/20 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-200 hover:bg-white/10"
              >
                Back to Floor Overview
              </button>
            </div>
            <Link
              href="/"
              className="rounded-full bg-white px-5 py-2 text-[11px] font-extrabold uppercase tracking-wider text-obsidian transition hover:bg-zinc-200"
            >
              Platform Overview
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
