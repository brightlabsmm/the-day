import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Every table a migration creates in public must turn row level security on. The API roles are
 * granted every new table by default (see table_grants), so a table without RLS would be readable
 * and writable by anyone signed in. This catches it before it reaches a database.
 */
const dir = path.join(process.cwd(), "supabase", "migrations");
const sql = readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => readFileSync(path.join(dir, f), "utf8").replace(/--.*$/gm, ""))
  .join("\n")
  .toLowerCase();

const created = [...sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?public\.([a-z0-9_]+)/g)].map((m) => m[1]);
const withRls = new Set([...sql.matchAll(/alter\s+table\s+(?:only\s+)?public\.([a-z0-9_]+)\s+enable\s+row\s+level\s+security/g)].map((m) => m[1]));

describe("migrations", () => {
  it("create at least one table", () => {
    expect(created.length).toBeGreaterThan(0);
  });

  it.each(created)("public.%s has row level security", (table) => {
    expect(withRls.has(table)).toBe(true);
  });
});
