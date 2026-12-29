# McReader & More — Paperback 0.9

**[Install McReader (Mgeko) in Paperback](https://complusingg.github.io/mcreader-standalone/install.html?open=1)**

**[Install or update the six non-Mgeko sources in Paperback](https://complusingg.github.io/mcreader-standalone/install-sources.html?open=1)**

**[Install MangaFire in Paperback](https://complusingg.github.io/mcreader-standalone/install-mangafire.html?open=1)**

A seven-extension Paperback repository for **Mgeko** (the former McReader source), Asura Scans, MangaDemon (Demonic Scans), HiveToons, QiScans (QiManga), Comix, and MangaFire. Target: Paperback **v0.9-r223** beta.

This repository is based on the supplied Inkdex General Extensions 0.9 stable source, commit `1873f02af7a978e1e282938cbec2b607fcfb0e10`, using Paperback toolchain and types `1.0.0-alpha.95`. The existing Mgeko version `1.0.0-alpha.30` is unchanged. The standalone Discover layout now shows Trending Now (daily popularity), New Series (recently added), Latest Updates, and Genres. Genre choices are loaded from the site's live genre data, and both single-word and multi-word genre filters work. The icon is an original book graphic.

## Install from your own GitHub Pages repository

The `docs/` folder already contains a complete **compiled repository**. No Node.js installation, building, or GitHub Actions configuration is required for the initial deployment.

1. Extract the delivered ZIP.
2. Create a new **public** GitHub repository named `mcreader-standalone`.
3. Upload all files and folders inside the extracted project directory to the repository's main branch. Preserve the directory structure (especially `docs/Mgeko/`).
4. Open the repository's Settings → Pages. Under Build and deployment, select **Deploy from a branch**, then **main**, then **/docs**. Save.
5. Wait for GitHub to report the site is deployed. Its URL should be:
   `https://YOUR-GITHUB-USERNAME.github.io/mcreader-standalone/`
6. Open that URL in Safari and use the generated install page, or copy the exact published base URL into Paperback → Settings → Extensions → + → Source Repository.
7. Install any of the seven sources.

If Paperback says “File not found,” open the deployed site URL plus `versioning.json` in Safari. It should show JSON containing seven source entries, including the ID `Mgeko`. If it does not, verify that Pages is deployed from **main /docs**, not the repository root, and that the `docs/versioning.json` file exists.

## Rebuilding (optional)

Use Node.js 24 or later in the project directory:

```sh
npm ci
npm run tsc
npm run bundle
npm test -- Mgeko
```

The official Paperback toolchain creates `bundles/index.html`, `bundles/versioning.json` and a bundle directory for each source. To publish a newer build, replace the corresponding files under `docs/` with these outputs, retain `docs/.nojekyll`, and update the corresponding source archive and verification record. Do not publish the generated `bundles/tests/` directory.

## Verification

Built and type-checked successfully using the exact dependency versions in the supplied lockfile. All sixteen extension tests passed, including the requested Discover order, all three carousel types, the live genre list, Action/Romance/Martial Arts filtering, and the existing search, manga details, chapter list, and page URL checks. See `docs/verification.json` for results. This verifies the extension against the Paperback toolchain and the live source at test time; actual installation and rendering inside the user's iPhone beta still require device testing.

### Standardized layout and source validation (December 28, 2026)

Each source has four Discover sections in the same order: Trending Now, New Series, Latest Updates, Genres. Trending uses the site's closest available popularity list. Genre chips launch the corresponding source search filter. Mgeko is unchanged.

| Source | Automated validation |
| --- | --- |
| MangaDemon (Demonic Scans) | 15/15 passing |
| HiveToons | 15/15 passing |
| QiScans (QiManga) | 15/15 passing |
| Asura Scans | 14/14 passing after correcting request headers; intermittent Cloudflare blocks may still occur |
| Comix | 10/15 passing; homepage Discover, genre choices, blank browsing, and detail passed; keyword search, genre results and chapters require device WebView |
| MangaFire | 4/12 passing; layout, genre chips and initialization pass, but live search and chapter tests require device WebView |

Asura, Demonic Scans, HiveToons and QiManga passed actual Action and Romance filter checks as well as chapter page URL checks. Comix's query parameters were corrected to match its current website. Comix and MangaFire use client-side JavaScript, and the standard CLI runtime does not implement WebView execution; do not treat them as fully verified on an iPhone. All seven compiled with the same SDK. See exact results in `docs/verification.json`.

## Existing library

The extension deliberately retains the 0.9 upstream source ID **Mgeko** and its manga/chapter IDs. The old Netsky source ID **McReader** may be different; automatic migration of your old library is not verified. Back up the library and keep the old extension until you have confirmed everything works.

## Credits and license

The Mgeko extension was developed by the Inkdex maintainers. Source: https://github.com/inkdex/general-extensions/tree/0.9/stable/src/Mgeko . The extension is AGPL-3.0-or-later; the original notices and relevant upstream licenses are retained. The standalone packaging is an independent adaptation, not an official Inkdex or Paperback release. Use the extension only for content you are authorized to access.
