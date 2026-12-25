import { getGamesBoard } from "@/lib/games";
import { getSports } from "@/lib/server/content";

export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(await getGamesBoard(new Date(), getSports().leagues), { headers: { "Cache-Control": "no-store, max-age=0" } });
}
