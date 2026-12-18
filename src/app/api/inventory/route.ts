import { NextResponse } from "next/server";
import { getAllPlots } from "@/lib/store";

export async function GET() {
  const plots = getAllPlots();
  return NextResponse.json({ plots }, { headers: { "Cache-Control": "no-store" } });
}
