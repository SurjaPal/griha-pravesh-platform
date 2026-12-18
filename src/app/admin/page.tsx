"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { COMPANY_INFO, TOWNSHIPS } from "@/data/townships";
import { LeadRecord, PlotStatus, PlotUnit } from "@/types/realestate";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Lock,
  LogOut,
  MessageCircle,
  ShieldCheck,
  Users
} from "lucide-react";

export default function AdminDashboardPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState("");
  const [plots, setPlots] = useState<PlotUnit[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadData = async () => {
    const [invRes, leadRes] = await Promise.all([
      fetch("/api/inventory", { cache: "no-store" }),
      fetch("/api/leads", { cache: "no-store" })
    ]);
    if (invRes.ok) {
      const d = await invRes.json();
      setPlots(d.plots || []);
    }
    if (leadRes.ok) {
      const d = await leadRes.json();
      setLeads(d.leads || []);
    }
  };

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        if (d.authenticated) loadData();
      })
      .catch(() => setAuthenticated(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin })
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Login failed");
      return;
    }
    setAuthenticated(true);
    setPin("");
    await loadData();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setLeads([]);
  };

  const updateStatus = async (plotId: string, status: PlotStatus) => {
    setSavingId(plotId);
    const res = await fetch(`/api/inventory/${plotId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      const data = await res.json();
      setPlots((prev) => prev.map((p) => (p.id === plotId ? data.plot : p)));
    }
    setSavingId(null);
  };

  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian text-slate-300">
        Verifying secure session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian p-6">
        <div className="w-full max-w-md rounded-3xl border border-white/15 bg-slatePanel p-8 shadow-glass">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-500/20 text-gold-300">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                Executive Sales Command
              </h1>
              <p className="text-xs text-slate-400">
                Protected by HMAC-SHA256 httpOnly Session Cookie
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Executive Access PIN
              </label>
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Demo PIN: GP2026"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3 text-sm text-white outline-none focus:border-gold-400"
              />
            </div>

            {authError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-gold-400 py-3 text-sm font-bold text-obsidian shadow-goldGlow hover:bg-gold-300"
            >
              Unlock Command Center
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-4">
            <Link href="/" className="text-xs text-slate-400 hover:text-gold-300">
              &larr; Platform Overview
            </Link>
            <span className="text-xs text-slate-600">&bull;</span>
            <Link href="/explorer" className="text-xs text-slate-400 hover:text-gold-300">
              3D Township Explorer &rarr;
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalInventoryCr = (
    plots.reduce((acc, p) => acc + p.landPriceLakhs, 0) / 100
  ).toFixed(2);
  const soldCount = plots.filter((p) => p.status === "sold").length;
  const reservedCount = plots.filter((p) => p.status === "reserved").length;
  const availableCount = plots.filter((p) => p.status === "available").length;

  return (
    <div className="min-h-screen bg-obsidian p-6 text-white">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-slatePanel p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-400">
              <ShieldCheck className="h-4 w-4" /> Griha Pravesh &mdash; Live Sales &amp; Inventory Command
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold">
              Executive Analytics &amp; Real-Time Plot Control
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-gold-400"
            >
              <ArrowLeft className="h-4 w-4" /> Platform Home
            </Link>
            <Link
              href="/explorer"
              className="flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-gold-300 hover:border-gold-400"
            >
              3D Explorer
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-xl bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>

        {/* KPI Cards (Matching Scene 0:00 SaaS Dashboard) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-slatePanel p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Active Land Portfolio</span>
              <BarChart3 className="h-4 w-4 text-gold-400" />
            </div>
            <div className="mt-2 text-3xl font-bold text-gold-300">₹{totalInventoryCr} Cr</div>
            <div className="mt-1 text-xs text-slate-400">{plots.length} digitized 3D plots</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slatePanel p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Available Inventory</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-3xl font-bold text-emerald-400">{availableCount}</div>
            <div className="mt-1 text-xs text-slate-400">
              {reservedCount} Reserved &bull; {soldCount} Sold
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slatePanel p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Qualified Buyer Leads</span>
              <Users className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-2 text-3xl font-bold text-sky-300">{leads.length}</div>
            <div className="mt-1 text-xs text-slate-400">Live from 3D site-visit bookings</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slatePanel p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Townships Connected</span>
              <ShieldCheck className="h-4 w-4 text-purple-400" />
            </div>
            <div className="mt-2 text-3xl font-bold text-white">{TOWNSHIPS.length}</div>
            <div className="mt-1 text-xs text-slate-400">Real-time sync to 3D frontend</div>
          </div>
        </div>

        {/* Live Plot Inventory Control Table */}
        <div className="rounded-3xl border border-white/10 bg-slatePanel p-5">
          <h2 className="text-lg font-semibold text-white">
            Live 3D Plot Status Controller (Instant Sync to 3D Map)
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Change any plot status below—the 3D color and booking availability update automatically on
            the main customer showcase.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2.5 pr-4">Plot Code</th>
                  <th className="py-2.5 pr-4">Township</th>
                  <th className="py-2.5 pr-4">Zone &amp; Facing</th>
                  <th className="py-2.5 pr-4">Area</th>
                  <th className="py-2.5 pr-4">Land Price</th>
                  <th className="py-2.5">Live Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {plots.map((p) => (
                  <tr key={p.id} className="hover:bg-white/5">
                    <td className="py-2.5 pr-4 font-mono font-bold text-gold-300">{p.code}</td>
                    <td className="py-2.5 pr-4 text-slate-200">{p.townshipId}</td>
                    <td className="py-2.5 pr-4 text-slate-300">
                      {p.zone} ({p.facing})
                    </td>
                    <td className="py-2.5 pr-4 text-slate-300">
                      {p.kottah} Kottah ({p.areaSqFt} sq.ft.)
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-white">₹{p.landPriceLakhs}L</td>
                    <td className="py-2.5">
                      <div className="flex gap-1.5">
                        {(["available", "reserved", "sold"] as PlotStatus[]).map((st) => (
                          <button
                            key={st}
                            disabled={savingId === p.id}
                            onClick={() => updateStatus(p.id, st)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize transition ${
                              p.status === st
                                ? st === "available"
                                  ? "bg-emerald-500 text-obsidian"
                                  : st === "reserved"
                                    ? "bg-amber-400 text-obsidian"
                                    : "bg-rose-500 text-white"
                                : "border border-white/10 bg-obsidian text-slate-400 hover:text-white"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Incoming Leads Table */}
        <div className="rounded-3xl border border-white/10 bg-slatePanel p-5">
          <h2 className="text-lg font-semibold text-white">Incoming Site-Visit &amp; Plot Inquiries</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2.5 pr-4">Ref ID</th>
                  <th className="py-2.5 pr-4">Buyer</th>
                  <th className="py-2.5 pr-4">Plot &amp; Package</th>
                  <th className="py-2.5 pr-4">Est. Deal</th>
                  <th className="py-2.5 pr-4">Visit Date</th>
                  <th className="py-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-white/5">
                    <td className="py-2.5 pr-4 font-mono text-gold-300">{l.id}</td>
                    <td className="py-2.5 pr-4">
                      <div className="font-semibold text-white">{l.name}</div>
                      <div className="text-slate-400">+91 {l.phone}</div>
                    </td>
                    <td className="py-2.5 pr-4 text-slate-300">
                      {l.plotCode} &bull; {l.villaOption}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-emerald-300">
                      ₹{l.estimatedTotalLakhs}L
                    </td>
                    <td className="py-2.5 pr-4 text-slate-300">{l.visitDate}</td>
                    <td className="py-2.5">
                      <a
                        href={`https://wa.me/91${l.phone}?text=${encodeURIComponent(
                          `Namaste ${l.name}, this is ${COMPANY_INFO.brandName} Durgapur regarding your site visit for Plot ${l.plotCode} on ${l.visitDate}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-3 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/30"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
