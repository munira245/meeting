import type { NextRequest } from "next/server";
import { fetchDayInfo, isNearbyDate } from "@/lib/prayerApi";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  if (!isNearbyDate(date)) return Response.json({ result: "failed" }, { status: 400 });
  try {
    return Response.json(await fetchDayInfo(date), { headers: { "Cache-Control": "private, max-age=3600" } });
  } catch (error) {
    console.warn("Could not load prayer times:", error);
    return Response.json({ result: "failed" }, { status: 502 });
  }
}
