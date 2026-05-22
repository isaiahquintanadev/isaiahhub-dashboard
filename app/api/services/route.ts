import { NextResponse } from "next/server";

import { getDashboardOverview } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const overview = await getDashboardOverview();

  return NextResponse.json({
    mode: overview.mode,
    services: overview.services,
  });
}
