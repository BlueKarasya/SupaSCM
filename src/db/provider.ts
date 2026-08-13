export type DatabaseProvider = "sqlite" | "supabase";

type Environment = Record<string, string | undefined>;

export function getDatabaseProvider(env: Environment = process.env): DatabaseProvider {
  return env.DATABASE_PROVIDER === "supabase" ? "supabase" : "sqlite";
}

export function hasSupabaseConfig(env: Environment = process.env) {
  return Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
