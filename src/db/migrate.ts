import { openDatabase } from "./client";

async function main() {
  const db = await openDatabase();
  db.close();
  console.log("SQLite schema migrated: data/local.sqlite");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
