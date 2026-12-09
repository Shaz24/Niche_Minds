/**
 * Fetches broad topics from the OpenAlex Topics API (https://api.openalex.org/topics)
 * and generates a Supabase-ready SQL migration file:
 *   supabase/migrations/202612090005_openalex_topics.sql
 *
 * Usage:
 *   node scripts/import-openalex-topics.mjs
 *   OPENALEX_API_KEY=your_key node scripts/import-openalex-topics.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const SEARCH_SEEDS = [
  'mythology',
  'folklore',
  'astronomy',
  'quantum physics',
  'artificial intelligence',
  'neuroscience',
  'philosophy',
  'psychology',
  'ancient history',
  'literature',
  'musicology',
  'architecture',
  'economics',
  'ecology',
  'genetics',
  'robotics',
  'linguistics',
  'cinema',
  'archaeology',
  'anthropology',
];

const apiKey = process.env.OPENALEX_API_KEY || '';

function escSql(value) {
  return value.replace(/'/g, "''");
}

async function fetchBatch(search) {
  const params = new URLSearchParams({
    search,
    'per-page': '10',
    select: 'id,display_name,field,domain,works_count',
  });
  if (apiKey) params.set('api_key', apiKey);

  const res = await fetch(`https://api.openalex.org/topics?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`OpenAlex returned ${res.status} for "${search}"`);
  }
  const json = await res.json();
  return json.results ?? [];
}

async function main() {
  const seen = new Map();

  for (const query of SEARCH_SEEDS) {
    const items = await fetchBatch(query);
    for (const item of items) {
      const name = (item.display_name || '').trim();
      const category = (
        item.field?.display_name ||
        item.domain?.display_name ||
        'OpenAlex Research'
      ).trim();

      if (name.length < 2 || name.length > 50) continue;
      if (!seen.has(name.toLowerCase())) {
        seen.set(name.toLowerCase(), { name, category });
      }
    }
  }

  const rows = Array.from(seen.values()).sort((a, b) =>
    a.category === b.category ? a.name.localeCompare(b.name) : a.category.localeCompare(b.category)
  );

  const valuesSql = rows
    .map((r) => `  ('${escSql(r.name)}', '${escSql(r.category)}', false)`)
    .join(',\n');

  const sql = `-- Generated from OpenAlex Topics API (${rows.length} topics across ${SEARCH_SEEDS.length} domains)\n\ninsert into public.interests (name, category, is_custom) values\n${valuesSql}\non conflict (name) do nothing;\n`;

  const outPath = path.resolve('supabase/migrations/202612090005_openalex_topics.sql');
  fs.writeFileSync(outPath, sql, 'utf8');
  console.log(`Generated ${rows.length} OpenAlex topics -> ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
