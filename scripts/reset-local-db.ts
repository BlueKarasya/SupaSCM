import fs from "node:fs/promises";
import path from "node:path";
import { openDatabase } from "../src/db/client";

async function main() {
  const file = path.join(process.cwd(), "data", "local.sqlite");
  await fs.rm(file, { force: true });
  const db = await openDatabase(file);
  db.close();
  console.log("Local SQLite database reset.");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
