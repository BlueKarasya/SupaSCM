import { describe, expect, it } from "vitest";
import { getDatabaseProvider, hasSupabaseConfig } from "../../src/db/provider";

describe("database provider selection", () => {
  it("defaults to SQLite for local development", () => {
    expect(getDatabaseProvider({})).toBe("sqlite");
  });

  it("selects Supabase only when explicitly configured", () => {
    expect(getDatabaseProvider({ DATABASE_PROVIDER: "supabase" })).toBe("supabase");
    expect(hasSupabaseConfig({ NEXT_PUBLIC_SUPABASE_URL: "https://demo.supabase.co", NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key" })).toBe(true);
  });
});
