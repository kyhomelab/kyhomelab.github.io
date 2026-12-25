# kyhomelab.github.io

Kyle Stanley's security engineering portfolio. Built with [Astro](https://astro.build), deployed to GitHub Pages by GitHub Actions.

## How it stays current

`npm run build` runs `scripts/sync-github.mjs` first. That script:

- pulls every `.kql` file from [kyhomelab/kql-queries](https://github.com/kyhomelab/kql-queries) and writes `src/data/detections.json` (title, description, category, tables, ATT&CK technique IDs, source)
- pulls the public repository list and writes `src/data/repos.json`

If GitHub cannot be reached, the committed snapshot is used and the build still passes. The workflow in `.github/workflows/deploy.yml` builds on every push to `main` and once a day.

## Where things live

| Path | What it is |
| --- | --- |
| `src/content/blog/` | Posts. Original Jekyll file names and front matter, served at `/blog/<slug>/` |
| `src/content/work/` | Case studies. Front matter lists the stack and the evidence links |
| `src/data/projects.json` | Project index shown on Work and in the home page query |
| `src/data/working-on.json` | "Building now" on the home page |
| `src/data/certifications.json` | Certifications on About |
| `src/lib/site.ts` | Name, role, tagline, contact links, navigation |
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
