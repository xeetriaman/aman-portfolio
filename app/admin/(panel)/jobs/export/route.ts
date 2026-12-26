import type { NextRequest } from "next/server";
import { getJobs } from "@/lib/admin/data";
import { today } from "@/lib/admin/format";
import { queryJobs, toCsv } from "@/lib/admin/jobs";
import { getTrack } from "@/lib/admin/track";

/** Downloads the jobs page's current view. Signed-out visitors are stopped by the proxy and the database rules. */
export async function GET(request: NextRequest) {
  const track = await getTrack();
  const { jobs, filter } = queryJobs(await getJobs(track), Object.fromEntries(request.nextUrl.searchParams), track);
  // The byte order mark makes Excel read accents and dashes correctly.
  return new Response(`\uFEFF${toCsv(jobs)}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${track}-jobs-${filter.key}-${today()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
