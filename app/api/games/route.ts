import { getGamesBoard } from "@/lib/games";
import { getSports } from "@/lib/server/content";

/*
 * Today's games as JSON, for the "Who's playing" board to refresh
 * itself without reloading the page. The response is rebuilt at most
 * once a minute, whatever the traffic.
 */
export const revalidate = 60;

export async function GET() {
  return Response.json(await getGamesBoard(new Date(), getSports().leagues));
}
