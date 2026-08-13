# SupaSCM Supabase Foundation Design

## Goal

Prepare SupaSCM for Vercel deployment with Supabase PostgreSQL as the persistent production database while preserving SQLite for local development.

## Current problem

The application currently opens a `sql.js` database file on every API request and persists it to the local filesystem. Vercel serverless instances do not provide a durable shared filesystem, so production demand and inventory data cannot safely be stored this way.

## Architecture

The application uses a provider switch at the server repository boundary:

- `DATABASE_PROVIDER=sqlite`: existing SQLite repository for local development and tests.
- `DATABASE_PROVIDER=supabase`: Supabase server client using the server-only service-role key for API routes.

The UI and API payloads remain unchanged. A Supabase PostgreSQL migration mirrors the current SQLite tables, adds indexes, enables RLS, and provides one server-side RPC for the inventory position query.

## Security

- `NEXT_PUBLIC_SUPABASE_ANON_KEY` is used for the current unauthenticated MVP.
- RLS is enabled for application tables.
- The current server API uses the anon role while authentication is not yet implemented; MVP RLS policies therefore allow the current planning API operations.
- Anonymous/browser clients are not granted direct table access by this foundation migration.

## Configuration

Local development defaults to SQLite. Vercel should set:

```env
DATABASE_PROVIDER=supabase
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<public-anon-key>
```

## Migration boundary

This change creates the Supabase schema and provider adapter. It does not migrate historical SQLite data, add user authentication, or import the Excel workbook automatically.
