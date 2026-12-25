// Refreshes src/data/detections.json, src/data/attack.json and src/data/repos.json from GitHub.
// Runs before every build. If GitHub is unreachable, the committed snapshot is kept
// so the build never fails because of the API.
//
//   node scripts/sync-github.mjs                 fetch from GitHub
//   KQL_LOCAL=/path/to/kql-queries node ...      read detections and ATT&CK data from a local clone

import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const OWNER = 'kyhomelab';
const KQL_REPO = 'kql-queries';
// ATT&CK tactics and techniques, generated in kql-queries from mitre-attack/attack-stix-data.
// The site never keeps its own tactic map: the tactic list changes between ATT&CK releases.
const ATTACK_PATH = 'tools/attack-techniques.json';
const root = fileURLToPath(new URL('..', import.meta.url));
const out = (name) => join(root, 'src', 'data', name);

const headers = { 'User-Agent': `${OWNER}-portfolio-build`, Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function gh(path) {
  const res = await fetch(`https://api.github.com/${path}`, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path}`);
  return res.json();
}

// Display order: threat detections first, then identity, audit and the rest.
const ORDER = ['Security', 'Identity', 'Audit'];
const rank = (c) => (ORDER.includes(c) ? ORDER.indexOf(c) : ORDER.length);

function parseKql(path, source) {
  // Header block: "// Key: value" lines, with indented "//   more text" continuing the last key.
  const meta = {};
  let last = null;
  for (const line of source.split('\n')) {
    const key = line.match(/^\/\/\s?(Title|Description|Category):\s*(.+)$/i);
    const more = line.match(/^\/\/\s{2,}(\S.*)$/);
    if (key) {
      last = key[1].toLowerCase();
      meta[last] = key[2].trim();
    } else if (more && last) {
      meta[last] += ` ${more[1].trim()}`;
    } else if (line.startsWith('//') || !line.trim()) {
      last = null;
    } else {
      break;
    }
  }
  const [folder, file] = path.split('/');
  const base = file.replace(/\.kql$/, '');
  // A table reference sits alone at column 0. Names bound with `let` are variables, not tables.
  const lets = new Set([...source.matchAll(/^let\s+([A-Za-z0-9_]+)\s*=/gm)].map((m) => m[1]));
  const tables = [...new Set(
    source.split('\n')
      .map((l) => l.match(/^(?:union\s+)?([A-Z][A-Za-z0-9_]+)\s*$/)?.[1])
      .filter((t) => t && !lets.has(t)),
  )];
  const techniques = [...new Set(source.match(/\bT\d{4}(?:\.\d{3})?\b/g) ?? [])].sort();
  return {
    id: `${folder}-${base}`.toLowerCase().replace(/_/g, '-'),
    path,
    title: meta.title ?? base.replace(/_/g, ' '),
    description: meta.description ?? '',
    category: folder,
    tables,
    techniques,
    url: `https://github.com/${OWNER}/${KQL_REPO}/blob/HEAD/${path}`,
    source: source.trim(),
  };
}

async function localKqlFiles(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await localKqlFiles(full)));
    else if (entry.name.endsWith('.kql')) found.push(full);
  }
  return found;
}

async function detections() {
  const local = process.env.KQL_LOCAL;
  let files;
  if (local) {
    files = await Promise.all(
      (await localKqlFiles(local)).map(async (f) => [relative(local, f), await readFile(f, 'utf8')]),
    );
  } else {
    const tree = await gh(`repos/${OWNER}/${KQL_REPO}/git/trees/HEAD?recursive=1`);
    const paths = tree.tree.filter((t) => t.type === 'blob' && /^[^/]+\/[^/]+\.kql$/.test(t.path)).map((t) => t.path);
    files = await Promise.all(
      paths.map(async (p) => {
        const res = await fetch(`https://raw.githubusercontent.com/${OWNER}/${KQL_REPO}/HEAD/${p}`, { headers });
        if (!res.ok) throw new Error(`${res.status} for ${p}`);
        return [p, await res.text()];
      }),
    );
  }
  return files
    .filter(([p]) => p.split('/').length === 2)
    .map(([p, src]) => parseKql(p, src))
    .sort(
      (a, b) =>
        rank(a.category) - rank(b.category) ||
        b.techniques.length - a.techniques.length ||
        a.title.localeCompare(b.title),
    );
}

// Tactics in matrix order plus every active technique, as { version, tactics, techniques }.
async function attack() {
  const local = process.env.KQL_LOCAL;
  let text;
  if (local) {
    text = await readFile(join(local, ATTACK_PATH), 'utf8');
  } else {
    const res = await fetch(`https://raw.githubusercontent.com/${OWNER}/${KQL_REPO}/HEAD/${ATTACK_PATH}`, { headers });
    if (!res.ok) throw new Error(`${res.status} for ${ATTACK_PATH}`);
    text = await res.text();
  }
  const { version, tactics, techniques } = JSON.parse(text);
  const ids = Object.keys(techniques ?? {});
  const known = new Set((tactics ?? []).map((t) => t.id));
  const valid =
    typeof version === 'string' &&
    known.size > 0 &&
    tactics.every((t) => t.id && t.name) &&
    ids.length > 0 &&
    ids.every(
      (id) =>
        /^T\d{4}(\.\d{3})?$/.test(id) &&
        techniques[id].name &&
        techniques[id].tactics?.length > 0 &&
        techniques[id].tactics.every((t) => known.has(t)),
    );
  if (!valid) throw new Error('unexpected shape');
  return { version, tactics, techniques };
}

// One tactic and one technique per line, so an ATT&CK update is a readable diff.
function attackJson({ version, tactics, techniques }) {
  const rows = (list) => list.map((row) => `    ${row}`).join(',\n');
  return [
    '{',
    `  "version": ${JSON.stringify(version)},`,
    '  "tactics": [',
    rows(tactics.map((t) => JSON.stringify({ id: t.id, name: t.name }))),
    '  ],',
    '  "techniques": {',
    rows(
      Object.keys(techniques)
        .sort()
        .map((id) => `${JSON.stringify(id)}: ${JSON.stringify({ name: techniques[id].name, tactics: techniques[id].tactics })}`),
    ),
    '  }',
    '}',
    '',
  ].join('\n');
}

async function repos() {
  const list = await gh(`users/${OWNER}/repos?per_page=100&sort=pushed`);
  return list
    .filter((r) => !r.fork && !r.archived && !r.private)
    .map((r) => ({
      name: r.name,
      description: r.description ?? '',
      url: r.html_url,
      language: r.language,
      stars: r.stargazers_count,
      pushed: r.pushed_at,
      topics: r.topics ?? [],
    }));
}

async function refresh(name, load, format = (data) => JSON.stringify(data, null, 2) + '\n') {
  try {
    const data = await load();
    const count = Array.isArray(data) ? data.length : Object.keys(data.techniques).length;
    if (!count) throw new Error('empty result');
    await writeFile(out(name), format(data));
    console.log(`[sync] ${name}: ${count} entries`);
  } catch (err) {
    console.warn(`[sync] ${name}: keeping committed snapshot (${err.message})`);
  }
}

await refresh('detections.json', detections);
await refresh('attack.json', attack, attackJson);
if (!process.env.KQL_LOCAL) await refresh('repos.json', repos);
