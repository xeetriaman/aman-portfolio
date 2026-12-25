import { cookies } from "next/headers";
import { TRACKS, type Track } from "@/lib/admin/constants";

export const TRACK_COOKIE = "admin-track";

export async function getTrack(): Promise<Track> {
  const value = (await cookies()).get(TRACK_COOKIE)?.value as Track;
  return TRACKS.includes(value) ? value : "data";
}
