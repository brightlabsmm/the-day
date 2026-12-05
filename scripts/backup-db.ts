/**
 * Read-only backup of a Supabase project: every table the API exposes, as JSON, and every file in
 * the media bucket. It never writes to the project.
 *
 *   pnpm backup:production            uses .env.ops-production (production keys, never committed)
 *   BACKUP_DIR=E:\backups pnpm backup:production
 *
 * Each run makes <BACKUP_DIR>/<project>/<date-time>/ with one <table>.json per table and _summary.json.
 * Media files are mirrored once into <BACKUP_DIR>/<project>/media/ and only new or changed files are
 * downloaded on later runs, so daily runs stay quick. Backups hold guests' names and wishes: keep
 * BACKUP_DIR outside the repository and off shared drives.
 *
 * This is a stopgap while the project is on Supabase's free plan, which keeps no backups. It does not
 * save database functions, policies or the auth schema; `pg_dump` (see README) covers those.
 */
import { mkdir, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { projectRef } from "./lib/target";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
const BUCKETS = ["wedding-media"];

async function main() {
  if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (in .env.ops-production)");
  const ref = projectRef(url);
  const root = path.join(process.env.BACKUP_DIR ?? path.join(os.homedir(), "the-day-backups"), ref);
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
  const dir = path.join(root, stamp);
  await mkdir(dir, { recursive: true });
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  console.log(`Backing up ${url} into ${dir}`);

  // Tables: whatever the API exposes in public, so tables added later are included without a code change.
  const spec = (await (await fetch(`${url}/rest/v1/`, { headers: { ...headers, Accept: "application/openapi+json" } })).json()) as {
    definitions?: Record<string, unknown>;
  };
  const tables: Record<string, number | string> = {};
  for (const table of Object.keys(spec.definitions ?? {}).sort()) {
    const rows: unknown[] = [];
    for (let from = 0; ; from += 1000) {
      const res = await fetch(`${url}/rest/v1/${table}?select=*`, { headers: { ...headers, Range: `${from}-${from + 999}`, "Range-Unit": "items" } });
      if (!res.ok) {
        tables[table] = `error ${res.status}`;
        break;
      }
      const page = (await res.json()) as unknown[];
      rows.push(...page);
      if (page.length < 1000) break;
    }
    await writeFile(path.join(dir, `${table}.json`), JSON.stringify(rows, null, 1));
    tables[table] ??= rows.length;
  }
  console.log("tables", tables);

  // Media: mirror each bucket, downloading only files that are new or a different size.
  const media: Record<string, { files: number; downloaded: number; bytes: number }> = {};
  for (const bucket of BUCKETS) {
    const stats = { files: 0, downloaded: 0, bytes: 0 };
    const walk = async (prefix: string): Promise<void> => {
      for (let offset = 0; ; offset += 1000) {
        const res = await fetch(`${url}/storage/v1/object/list/${bucket}`, {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ prefix, limit: 1000, offset, sortBy: { column: "name", order: "asc" } }),
        });
        if (!res.ok) throw new Error(`list ${bucket}/${prefix}: ${res.status} ${await res.text()}`);
        const items = (await res.json()) as { name: string; id: string | null; metadata?: { size?: number } | null }[];
        for (const item of items) {
          const name = prefix ? `${prefix}/${item.name}` : item.name;
          if (item.id === null) {
            await walk(name); // a folder
            continue;
          }
          stats.files++;
          const size = item.metadata?.size ?? -1;
          const file = path.join(root, "media", bucket, ...name.split("/"));
          const existing = await stat(file).catch(() => null);
          if (existing && existing.size === size) continue;
          const body = await fetch(`${url}/storage/v1/object/${bucket}/${name.split("/").map(encodeURIComponent).join("/")}`, { headers });
          if (!body.ok) throw new Error(`download ${bucket}/${name}: ${body.status}`);
          const buf = Buffer.from(await body.arrayBuffer());
          await mkdir(path.dirname(file), { recursive: true });
          await writeFile(file, buf);
          stats.downloaded++;
          stats.bytes += buf.length;
        }
        if (items.length < 1000) break;
      }
    };
    await walk("");
    media[bucket] = stats;
  }
  console.log("media", media);

  await writeFile(path.join(dir, "_summary.json"), JSON.stringify({ at: new Date().toISOString(), project: url, tables, media }, null, 1));
  console.log(`Done: ${dir}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
