import { NextRequest, NextResponse } from "next/server";
import { COMPANY_INFO, TOWNSHIPS, VILLA_OPTIONS } from "@/data/townships";
import { calculateIndianHomeLoanEmi, formatINR } from "@/lib/emi";
import { escapeHtml } from "@/lib/security";
import { getAllPlots } from "@/lib/store";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ plotId: string }> }
) {
  const { plotId } = await context.params;
  if (!/^[A-Z0-9-]{3,20}$/.test(plotId)) {
    return new NextResponse("Invalid Plot ID", { status: 400 });
  }

  const villaParam = req.nextUrl.searchParams.get("villa") || "plot-only";
  const plot = getAllPlots().find((p) => p.id === plotId);
  if (!plot) {
    return new NextResponse("Plot not found", { status: 404 });
  }

  const township = TOWNSHIPS.find((t) => t.id === plot.townshipId);
  const villa = VILLA_OPTIONS.find((v) => v.id === villaParam) || VILLA_OPTIONS[0];
  const totalLakhs = Number((plot.landPriceLakhs + villa.constructionCostLakhs).toFixed(2));
  const emi = calculateIndianHomeLoanEmi(totalLakhs, 20, 8.75, 20);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Griha Pravesh — Quotation ${escapeHtml(plot.code)}</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; background: #0B1120; color: #F8FAFC; margin: 0; padding: 36px; }
    .sheet { max-width: 780px; margin: 0 auto; background: #111827; border: 1px solid #334155; border-radius: 16px; padding: 36px; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #334155; padding-bottom: 20px; }
    .brand { font-size: 26px; font-weight: 700; color: #E8BA5D; letter-spacing: 0.5px; }
    .sub { color: #94A3B8; font-size: 13px; margin-top: 4px; }
    .badge { background: rgba(232,186,93,0.15); color: #F6D58E; border: 1px solid rgba(232,186,93,0.4); padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-top: 24px; }
    .card { background: #0F172A; border: 1px solid #1E293B; border-radius: 12px; padding: 16px; }
    .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #94A3B8; }
    .val { font-size: 18px; font-weight: 600; margin-top: 4px; color: #F8FAFC; }
    .gold { color: #E8BA5D; }
    .footer { margin-top: 28px; padding-top: 16px; border-top: 1px solid #334155; font-size: 12px; color: #94A3B8; display: flex; justify-content: space-between; }
    .print-btn { margin-top: 20px; background: #E8BA5D; color: #0B1120; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 700; cursor: pointer; }
    @media print { .print-btn { display: none; } body { background: #fff; color: #0f172a; padding: 0; } .sheet { background: #fff; border: none; } .card { background: #f8fafc; border-color: #e2e8f0; } .val { color: #0f172a; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">${escapeHtml(COMPANY_INFO.brandName)}</div>
        <div class="sub">${escapeHtml(COMPANY_INFO.address)}</div>
        <div class="sub">Phone: ${escapeHtml(COMPANY_INFO.phoneDisplay)} &bull; Email: ${escapeHtml(COMPANY_INFO.email)}</div>
      </div>
      <div class="badge">Personalized Spatial Quotation</div>
    </div>

    <div class="grid">
      <div class="card">
        <div class="label">Township &amp; Plot ID</div>
        <div class="val">${escapeHtml(township?.name || "")} &mdash; ${escapeHtml(plot.code)}</div>
        <div class="sub">${escapeHtml(township?.location || "")} (${escapeHtml(plot.zone)})</div>
      </div>
      <div class="card">
        <div class="label">Dimensions &amp; Vastu</div>
        <div class="val">${plot.kottah} Kottah (${plot.areaSqFt.toLocaleString("en-IN")} Sq.Ft.)</div>
        <div class="sub">${escapeHtml(plot.facing)} Facing &bull; ${plot.roadWidthFt} ft Paved Road</div>
      </div>
      <div class="card">
        <div class="label">Selected Construction Package</div>
        <div class="val">${escapeHtml(villa.name)}</div>
        <div class="sub">${villa.builtUpSqFt > 0 ? `${villa.builtUpSqFt} Sq.Ft. Built-Up (${villa.bedrooms} BHK)` : "Freehold Residential Plot Only"}</div>
      </div>
      <div class="card">
        <div class="label">RERA &amp; Live Status</div>
        <div class="val">${escapeHtml(plot.status.toUpperCase())}</div>
        <div class="sub">Ref: ${escapeHtml(plot.reraRef)}</div>
      </div>
    </div>

    <div class="grid">
      <div class="card">
        <div class="label">Total Turnkey Estimate</div>
        <div class="val gold">₹${totalLakhs.toFixed(2)} Lakhs</div>
        <div class="sub">Land: ₹${plot.landPriceLakhs.toFixed(2)}L + Build: ₹${villa.constructionCostLakhs.toFixed(2)}L</div>
      </div>
      <div class="card">
        <div class="label">Indicative Home Loan EMI (20 Yrs @ 8.75%)</div>
        <div class="val">${escapeHtml(formatINR(emi.monthlyEmi))}/mo</div>
        <div class="sub">Assuming 20% Down Payment (Loan: ₹${emi.loanAmountLakhs}L)</div>
      </div>
    </div>

    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>

    <div class="footer">
      <span>Generated dynamically by Griha Pravesh Spatial Sales Engine</span>
      <span>Date: ${new Date().toLocaleDateString("en-IN")}</span>
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}
