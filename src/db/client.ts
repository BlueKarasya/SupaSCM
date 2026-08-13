import fs from "node:fs/promises";
import path from "node:path";
import initSqlJs, { type Database } from "sql.js";

export type SqliteDatabase = Database;

const schemaPath = path.join(process.cwd(), "db", "schema.sql");
const wasmPath = path.join(process.cwd(), "node_modules", "sql.js", "dist", "sql-wasm.wasm");

export async function openMemoryDatabase(): Promise<SqliteDatabase> {
  const SQL = await initSqlJs({ locateFile: () => wasmPath });
  return new SQL.Database();
}

export async function openDatabase(filePath = path.join(process.cwd(), "data", "local.sqlite")): Promise<SqliteDatabase> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const SQL = await initSqlJs({ locateFile: () => wasmPath });
  let db: SqliteDatabase;
  try {
    db = new SQL.Database(new Uint8Array(await fs.readFile(filePath)));
  } catch {
    db = new SQL.Database();
  }
  migrateDatabase(db);
  await persistDatabase(db, filePath);
  return db;
}

export async function persistDatabase(db: SqliteDatabase, filePath = path.join(process.cwd(), "data", "local.sqlite")) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, Buffer.from(db.export()));
}

export function migrateDatabase(db: SqliteDatabase) {
  const schema = requireSchema();
  db.run(schema);
}

function requireSchema(): string {
  return require("node:fs").readFileSync(schemaPath, "utf8") as string;
}
