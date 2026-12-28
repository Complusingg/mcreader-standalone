# McReader & More — Paperback 0.9

**[Install McReader (Mgeko) in Paperback](https://complusingg.github.io/mcreader-standalone/install.html?open=1)**

**[Install the five new sources in Paperback](https://complusingg.github.io/mcreader-standalone/install-sources.html?open=1)**

A six-extension Paperback repository for **Mgeko** (the former McReader source), Asura Scans, MangaDemon (Demonic Scans), HiveToons, QiScans (QiManga), and Comix. Target: Paperback **v0.9-r223** beta.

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
7. Install any of the six sources.

If Paperback says “File not found,” open the deployed site URL plus `versioning.json` in Safari. It should show JSON containing six source entries, including the ID `Mgeko`. If it does not, verify that Pages is deployed from **main /docs**, not the repository root, and that the `docs/versioning.json` file exists.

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

### Added source validation (December 28, 2026)
 
| Source | Automated validation |
| --- | --- |
| MangaDemon (Demonic Scans) | 8/8 passing, including Discover and nonempty chapter page lists |
| HiveToons | 8/8 passing, including Discover and nonempty chapter page lists |
| QiScans (QiManga) | 8/8 passing; new website domain and existing working API |
| Asura Scans | Search and Discover pass; details and downstream chapter tests blocked by Cloudflare, requires app-side verification |
| Comix | Public Discover sections and title detail pass; search and chapter reading require the device WebView, unavailable in CLI |

All six compiled using the same Paperback SDK. Comix defaults its browse filters to safe/suggestive titles; the website's own public homepage lists supply Trending Now, New Series and Latest Updates. Asura and Comix are included as experimental/device-test-needed sources. Not all chapters or series have been tested. See the exact test output in `docs/verification.json`.

## Existing library

The extension deliberately retains the 0.9 upstream source ID **Mgeko** and its manga/chapter IDs. The old Netsky source ID **McReader** may be different; automatic migration of your old library is not verified. Back up the library and keep the old extension until you have confirmed everything works.

## Credits and license

The Mgeko extension was developed by the Inkdex maintainers. Source: https://github.com/inkdex/general-extensions/tree/0.9/stable/src/Mgeko . The extension is AGPL-3.0-or-later; the original notices and relevant upstream licenses are retained. The standalone packaging is an independent adaptation, not an official Inkdex or Paperback release. Use the extension only for content you are authorized to access.
