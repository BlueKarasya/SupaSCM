import { NextResponse } from "next/server";
import { getDatabaseProvider, hasSupabaseConfig } from "../../../src/db/provider";

export function GET() { return NextResponse.json({ ok: true, database: getDatabaseProvider(), supabaseConfigured: hasSupabaseConfig(), environment: process.env.VERCEL ? "vercel" : "local" }); }
