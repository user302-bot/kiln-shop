import { mkdirSync } from "node:fs";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { databaseAuthToken, databaseUrl } from "../src/db/config";

const url = databaseUrl();
const local = url.startsWith("file:");

// On Vercel the file system is read-only at runtime, so a local SQLite file
// would build fine and then fail on the first request. Stop early instead.
if (process.env.VERCEL && local) {
  console.error(
    "\nDATABASE_URL is not set. On Vercel the shop needs a Turso database:\n" +
      "add DATABASE_URL and DATABASE_AUTH_TOKEN in Project Settings > Environment Variables, then redeploy.\n",
  );
  process.exit(1);
}
if (process.env.VERCEL && !process.env.AUTH_SECRET?.trim()) {
  console.warn("Warning: AUTH_SECRET is not set, so admin sessions use a public default key. Add one in Vercel.");
}

if (local) mkdirSync("./data", { recursive: true });

const db = drizzle(createClient({ url, authToken: databaseAuthToken() }));
await migrate(db, { migrationsFolder: "./drizzle" });
console.log("Migrations applied to", local ? url : "remote database");
