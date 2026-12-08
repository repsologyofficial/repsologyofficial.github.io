# Repsology.org — handover for going live

This repo is the new repsology.org. It replaces the WordPress site that runs on Hostinger today.

- **Preview (live now):** https://repsologyofficial.github.io/
- **Stack:** [Astro](https://astro.build) static site, Arabic at `/` and English at `/en/`. No server, no database.
- **Deploys:** every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages.
- **GitHub org:** `repsologyofficial` (owner: `mohawedyasser`). Ask him to invite you as an owner.

## Current state

| Item | Status |
|---|---|
| New site on GitHub Pages | Live at the preview URL above |
| `repsology.org` DNS | Still points to the old WordPress (Hostinger CDN) |
| Custom domain in repo Settings → Pages | Not set yet (removed so the preview URL keeps working) |
| Domain verification for the org | Started; waiting for the TXT record below |
| Email (`@repsology.org`) | Titan, via the MX/SPF records. Must not change |

Article URLs are the same as on WordPress (`/news-1036/`, `/category/<slug>/`, `/tag/<slug>/`, `/job/<slug>/`), so no redirects are needed for them. Removed WordPress pages (`/speakup/`, `/login/`, `/my-account/`, `/subscribe/`, `/coming-soon/`, `/companies/`, `/feed/`) redirect to their new pages.

## Going live — option A: keep GitHub Pages (recommended, free)

1. **Set the custom domain first.** Repo → Settings → Pages → Custom domain: `repsology.org` → Save. Do this before touching DNS.
2. **DNS at Hostinger** (hPanel → Domains → repsology.org → DNS / Nameservers):

   Delete:
   - every `A`, `AAAA` or `ALIAS` record on `@`
   - `CNAME www → www.repsology.org.cdn.hstgr.net`

   If hPanel won't delete them or puts them back, turn off the Hostinger CDN for the site first (Websites → repsology.org → CDN → Disable).

   Add:

   | Type | Name | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | AAAA (optional) | @ | 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153 |
   | CNAME | www | repsologyofficial.github.io |
   | TXT | _github-pages-challenge-repsologyofficial | cb3f705e8195ef24bad36ad852b48b |

   Keep as they are: `MX mx1/mx2.titan.email`, the SPF `TXT`, and any DKIM/DMARC records.
3. **After DNS has propagated** (minutes, up to 24 h):
   - Org → Settings → Pages → Verified domains → `repsology.org` → Verify.
   - Repo → Settings → Pages → tick **Enforce HTTPS** once the certificate is ready.
4. **Do not cancel the Hostinger plan** before checking whether the Titan email is tied to it.

## Going live — option B: host the build on Hostinger instead

No DNS changes are needed, because the domain already points to Hostinger.

1. Back up the WordPress site, then empty `public_html`.
2. `npm ci && npm run build`, then upload the contents of `dist/` to `public_html`.
3. Add `ErrorDocument 404 /404.html` to `public_html/.htaccess`.
4. For automatic deploys, replace the GitHub Pages deploy job with an FTP/SSH upload of `dist/` to Hostinger (credentials as repo secrets), and turn off Pages in repo Settings.

With option B, the Hostinger CDN and plan stay in use.

## Build locally

```bash
npm ci
npm run dev       # http://localhost:4321
npm run build     # media check → astro build → search index → image sizes → article PDFs
```

The build runs these steps in order, and stops on the first one that fails:

1. `scripts/check-media.mjs` checks every file in `public/media/` against the allowed types and sizes in `src/data/rules.json` (images up to 5 MB, documents up to 25 MB).
2. `astro build` validates every article, library file and job against `src/content.config.ts`. A bad section, slug, file type or missing image stops the build with the file name.
3. Pagefind builds the search index.
4. `scripts/images.mjs` writes 480 px and 960 px copies of each cover to `dist/media/w480/` and `dist/media/w960/`; pages already point to them with `srcset`.
5. `scripts/pdf.mjs` makes a PDF for every article with `download: true` and no attached file. It needs Google Chrome or Chromium: GitHub's Ubuntu runners already have it; locally, set `CHROME_PATH` if Chrome isn't at `/usr/bin/google-chrome`. Chrome only loads pages from the build itself, and any failed PDF fails the build.

PDFs and image copies are cached in `.cache/` (kept between GitHub builds with `actions/cache`), so a build only redoes pages that changed. Delete `.cache/` to rebuild everything.

## Where things are

| What | Where |
|---|---|
| Articles | `src/content/posts/ar/*.md`, `src/content/posts/en/*.md` (file name = URL slug) |
| Images and uploaded files | `public/media/` |
| Jobs | `src/content/jobs/*.md` |
| Library (downloadable files) and its topics | `src/content/library/*.md`, `src/data/library.json` |
| Sections (categories) and menu | `src/data/categories.json`, `src/data/home.json` |
| Site settings: email, social links, Google Analytics `G-R8YG923YX8`, form key | `src/i18n.ts` |
| Content rules (slug format, lengths, file types and sizes) | `src/data/rules.json`, read by the build and the editor |
| Editor (Pages CMS) config | `.pages.yml`, generated by `npm run cms-config` |
| Routes (Arabic at `/`, English at `/en/`, page 2+ at `/page/N/`) | `src/pages/[...lang]/`, helpers in `src/lib/routes.ts` |
| Old WordPress import and preview scripts | Removed after the import. They're in git history at commit `43c899c` (`scripts/migrate.mjs`). |

## Editing content

Editors use [Pages CMS](https://app.pagescms.org) with their GitHub account (see `README.md`, in Arabic). Each save is a commit, and the site updates in about two minutes.

## Not carried over from WordPress

- 378 old comments (the new site has no comments)
- Google AdSense ads
- User accounts / login, and the Download Manager plugin
- Forms: `formKey` in `src/i18n.ts` is empty, so the contact and "share your story" forms copy the visitor's message to their clipboard and open their email app addressed to info@repsology.org, with only a subject in the link (no personal details in the URL). Add a free [Web3Forms](https://web3forms.com) key (made with info@repsology.org) to send them straight to the inbox. Both ways have a hidden spam trap, ignore forms sent in under 3 seconds, and allow 3 messages per visitor every 10 minutes.

## Privacy

Google Analytics (`G-R8YG923YX8`) loads only after a visitor clicks **Accept** in the banner (`src/components/ConsentBanner.astro`). **Privacy settings** in the footer reopens it; declining removes the `_ga` cookies. Expect fewer recorded visits than WordPress showed, since visitors who decline or ignore the banner aren't counted. The privacy policy pages describe this.
