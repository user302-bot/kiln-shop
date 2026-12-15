// Where the database lives. Empty values count as unset, so a blank
// variable in a hosting dashboard falls back to the local SQLite file.
export const LOCAL_DB_URL = "file:./data/kiln.db";

export const databaseUrl = () => process.env.DATABASE_URL?.trim() || LOCAL_DB_URL;
export const databaseAuthToken = () => process.env.DATABASE_AUTH_TOKEN?.trim() || undefined;
