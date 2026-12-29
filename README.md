# AFO's Extensions

[Open the Paperback 0.9 repository](https://complusingg.github.io/mcreader-standalone/) · [Install Atsu](https://complusingg.github.io/mcreader-standalone/install-atsu.html?open=1) · [Install MangaFire](https://complusingg.github.io/mcreader-standalone/install-mangafire.html?open=1)

Mgeko, Demonic Scans, HiveToons, QiManga, Asura Scans and Atsu have Trending Now, New Series, Latest Updates and Genres. Atsu uses daily popularity and live genre IDs.

MangaFire shows Most Recent Popular, Recommended for You, and Latest Updates. It stores the last successfully loaded chapter’s series ID locally and sends it to MangaFire for guest recommendations. Until then, or if the list is empty, it uses top-rated titles. Advanced search still offers genre filters.

## Verification and building

With Node 24 run `npm ci`, `npm run tsc`, `npm run bundle`, then `node check-discover.mjs` for offline fixtures. Use `npm test -- Atsumaru` or another source ID for live checks. The CLI lacks WebView support for MangaFire and the build environment blocked atsu.moe. Both passed fixture checks and need on-device verification. See docs/verification.json for the live attempts and prior results for unchanged sources.

Publish bundles/versioning.json and the matching source folders under docs, preserving the custom HTML pages. Keep docs/source.zip current. See NOTICE.md and LICENSES for upstream credits and licenses.
