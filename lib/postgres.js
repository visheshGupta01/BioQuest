import { Client } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import * as schema from "../db/schema";

export async function withPostgres(callback) {
  const { env } = await getCloudflareContext({ async: true });
  const connectionString = env.HYPERDRIVE?.connectionString;
  if (!connectionString) throw new Error("Missing Cloudflare Hyperdrive binding HYPERDRIVE.");

  // Hyperdrive owns the upstream pool; create one lightweight client per Worker request.
  const client = new Client({ connectionString });
  try {
    await client.connect();
    const db = drizzle(client, { schema });
    return await callback({ client, db, env });
  } finally {
    await client.end().catch((error) => {
      console.error("PostgreSQL client shutdown failed:", error.message);
    });
  }
}
