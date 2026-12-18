# Potomac Module Crew website

A static site built with [Eleventy](https://www.11ty.dev/). Content lives in plain text files that members edit through forms at `/admin` (see `EDITING-GUIDE.md`).

## Run it on your computer

```bash
npm install
```

```bash
npm start
```

Then open http://localhost:8080. `npm run build` writes the finished site to `_site/`.

## Where things are

| Folder | What it holds |
|---|---|
| `src/content/shows/` | One file per PMC show |
| `src/content/regional/` | One file per regional (non-PMC) show |
| `src/content/albums/` | One file per photo album |
| `src/content/tips/` | One file per tip |
| `src/content/standards/` | The module standard drawings |
| `src/_data/` | Club details, videos, stores, museums and links |
| `src/media/` | Photos. Member uploads go in `src/media/uploads/` |
| `src/files/` | PDFs for download |
| `src/pages/`, `src/_includes/`, `src/css/`, `src/js/` | Page templates, styles and scripts |
| `src/admin/` | The site editor and its form definitions (`config.yml`) |
| `src/static/` | Redirects from the old page addresses, and security headers |

## Putting it online (one-time setup)

1. Create a GitHub repository and push this folder to it.
2. Connect the repository to a static host. Cloudflare Pages and Netlify both have free plans and issue HTTPS certificates automatically. Build command: `npm run build`. Output folder: `_site`.
3. Check that the `repo` line in `src/admin/config.yml` names the repository the site is built from.
4. Set up sign-in for the editor. Sveltia CMS needs a small sign-in helper for the "Sign in with GitHub" button; see the Sveltia CMS documentation on GitHub authentication. Until then, an editor can sign in with a GitHub access token.
5. Give each editor a free GitHub account and add them to the repository as collaborators.
6. Point `potomac-module-crew.org` at the new host. The old page addresses redirect to the new pages (`src/static/_redirects`).

The `_redirects` and `_headers` files use the format Cloudflare Pages and Netlify share. On a different host they need translating.

## How the schedule stays current

Each show page checks today's date in the visitor's browser, so a show drops out of "Coming up" the day after it ends even if nobody has edited the site. A rebuild (any published edit) makes the same change permanent.

## Preview address

Every push to `main` also publishes a preview through GitHub Pages (`.github/workflows/pages.yml`). The preview is marked so search engines skip it. Redirects from old addresses and the security headers only work on the final host, not on the preview.
