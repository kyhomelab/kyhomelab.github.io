# kyhomelab.github.io

Kyle Stanley's security engineering portfolio. Built with [Astro](https://astro.build), deployed to GitHub Pages by GitHub Actions.

## How it stays current

`npm run build` runs `scripts/sync-github.mjs` first. That script:

- pulls every `.kql` file from [kyhomelab/kql-queries](https://github.com/kyhomelab/kql-queries) and writes `src/data/detections.json` (title, description, category, tables, ATT&CK technique IDs, source)
- pulls `tools/attack-techniques.json` from the same repository and writes `src/data/attack.json` (ATT&CK version, tactics in matrix order, every active technique with its name and tactics)
- pulls the public repository list and writes `src/data/repos.json`

If GitHub cannot be reached, the committed snapshot is used and the build still passes. The workflow in `.github/workflows/deploy.yml` builds on every push to `main` and once a day.

## ATT&CK coverage map

`/detections/` ends with a coverage map: one column per tactic, one cell per parent technique, shaded by how many detections name that technique or one of its sub-techniques. A shaded cell links to `/detections/#technique=T1059`, which filters the list to the detections covering it.

- The numbers come from `src/lib/attack.ts`, which joins `detections.json` to `attack.json`. Nothing is kept by hand: a new `// MITRE:` line in `kql-queries` shows up on the next build, and so does a new ATT&CK release once `tools/attack-techniques.json` is regenerated there.
- A technique ID that the pinned ATT&CK release does not have (revoked or mistyped) is not counted. It is listed under the map instead.
- The same data is served as an ATT&CK Navigator layer at `/detections/attack-layer.json` (`src/pages/detections/attack-layer.json.ts`).
- The shades are the `--heat-*` tokens in `src/styles/global.css`, mixed from `--link` and `--surface`.

To preview against a local clone of `kql-queries`, including a branch that has not merged:

```sh
KQL_LOCAL=/path/to/kql-queries node scripts/sync-github.mjs && npx astro dev
```

## Where things live

| Path | What it is |
| --- | --- |
| `src/content/blog/` | Posts. Original Jekyll file names and front matter, served at `/blog/<slug>/` |
| `src/content/work/` | Case studies. Front matter lists the stack and the evidence links |
| `src/data/projects.json` | Project index shown on Work and in the home page query |
| `src/data/working-on.json` | "Building now" on the home page |
| `src/data/certifications.json` | Certifications on About |
| `src/lib/site.ts` | Name, role, tagline, contact links, navigation |
| `src/lib/attack.ts` | ATT&CK coverage worked out from `detections.json` and `attack.json` |
| `src/data/attack.json` | ATT&CK tactics and techniques, synced from `kql-queries`. Committed as the fallback snapshot |
| `src/styles/global.css` | All styling and the color tokens |
| `public/honeypot-attacks/` | The attack replay map, kept as a standalone page |
| `public/assets/` | Images, the resume PDF and the map's data |

## Adding content

- New post: add `YYYY-MM-DD-title.md` to `src/content/blog/` with `title`, `description`, `date` and `tags`.
- New case study: add a `.md` file to `src/content/work/` with `title`, `summary`, `order`, `stack` and `evidence`.
- New detection: push a `.kql` file to `kql-queries`. It appears here on the next build.

## Local commands

```sh
npm install
npm run dev      # local preview
npm run build    # sync from GitHub, then build to dist/
```

## Deploying

Repository Settings, Pages, Source must be set to "GitHub Actions".
