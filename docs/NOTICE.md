# Attribution

Mgeko source (including its original file copyright and license headers): Copyright 2026 The Inkdex maintainers, AGPL-3.0-or-later. Based on the user-provided archive of Inkdex's General Extensions repository at commit 1873f02af7a978e1e282938cbec2b607fcfb0e10, branch 0.9/stable.

Upstream: https://github.com/inkdex/general-extensions

Test-suite implementation: Faizan Durrani, MIT; see LICENSES/MIT.txt. The standalone test file adds verification of chapter page URLs, text search, the three Discover sections, and genre filtering. The original Mgeko website-logo PNG was replaced by an original book icon for the standalone package. Standalone source changes: Discover section order and sort mappings, current genre-list parsing with legacy fallback, and normalization of genre names in filter requests. The source ID and manga/chapter ID formats are unchanged. The corresponding source and exact package lock are included with this distribution.

The Paperback toolchain generates the repository homepage, metadata and compiled JavaScript. This is a third-party repository, not an official release of Inkdex or Paperback.

Additional sources:
- MangaDemon, HiveToons, and QiScans: Copyright 2026 The Inkdex maintainers, AGPL-3.0-or-later, from the same user-provided Inkdex archive. QiScans updated to qimanga.com (retains working API host).
- AsuraScans and Comix, including the shared image helper: Copyright 2024 Paperback Community, adapted from Nicartjay/PaperbackExt (https://github.com/Nicartjay/PaperbackExt), commit 6dc24e3aeb92ed5a0751e9550f9cb62027cc4b59, MIT; see LICENSES/Nicartjay-MIT.txt. Original author credits retained. Type compatibility fixes, Comix domain updated to comix.ws, public homepage Discover sections, safe/suggestive default filters, and repository-hosted fallback cover. Original new icons replace website icons. New and modified tests accompany the source code.
