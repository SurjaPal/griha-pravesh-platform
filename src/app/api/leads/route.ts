import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import { checkRateLimit, getClientIp, sanitizeText, verifySameOrigin } from "@/lib/security";
import { addLead, getAllLeads } from "@/lib/store";
import { LeadRecord } from "@/types/realestate";

const leadSchema = z
  .object({
    name: z.string().min(2).max(80),
    phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
    email: z.string().email().max(120).optional().or(z.literal("")),
    townshipId: z.enum(["janapriya-abasan", "griha-lakshmi-niwas", "griha-pravesh-city"]),
    plotCode: z.string().regex(/^[A-Z0-9-]{3,20}$/),
    villaOption: z.enum(["plot-only", "2bhk-simplex", "3bhk-duplex", "4bhk-luxury"]),
    estimatedTotalLakhs: z.number().min(1).max(500),
    visitDate: z.string().min(4).max(30),
    notes: z.string().max(300).optional().default("")
  })
  .strict();

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ leads: getAllLeads() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`leads:${ip}`, 6, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Please wait ${rl.retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const record: LeadRecord = {
    id: `LD-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
    createdAt: new Date().toISOString(),
    name: sanitizeText(parsed.data.name, 80),
    phone: parsed.data.phone,
    email: sanitizeText(parsed.data.email || "", 120),
    townshipId: parsed.data.townshipId,
    plotCode: parsed.data.plotCode,
    villaOption: parsed.data.villaOption,
    estimatedTotalLakhs: Number(parsed.data.estimatedTotalLakhs.toFixed(2)),
    visitDate: sanitizeText(parsed.data.visitDate, 30),
    notes: sanitizeText(parsed.data.notes || "", 300),
    status: "Site Visit Scheduled"
  };

  addLead(record);
  return NextResponse.json({ success: true, lead: record }, { status: 201 });
}
