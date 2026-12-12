import { Client } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import * as schema from "../db/schema";

export async function withPostgres(callback) {
  const { env } = await getCloudflareContext({ async: true });
  const connectionString = env.HYPERDRIVE?.connectionString;
  if (!connectionString) throw new Error("Missing Cloudflare Hyperdrive binding HYPERDRIVE.");

  // Hyperdrive owns the upstream pool. Bound connection and query waits so a
  // cold or unhealthy upstream cannot leave a Worker request pending forever.
  const client = new Client({
    connectionString,
    connectionTimeoutMillis: 5000,
    query_timeout: 10000,
    statement_timeout: 8000,
    lock_timeout: 3000,
    keepAlive: true,
  });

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
