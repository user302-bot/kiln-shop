import "server-only";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";
import { databaseAuthToken, databaseUrl } from "./config";

const client = createClient({
  url: databaseUrl(),
  authToken: databaseAuthToken(),
});

export const db = drizzle(client, { schema });
export { schema };
