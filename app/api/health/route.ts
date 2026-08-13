import { NextResponse } from "next/server";

export function GET() { return NextResponse.json({ ok: true, database: "sqlite", environment: "local" }); }
