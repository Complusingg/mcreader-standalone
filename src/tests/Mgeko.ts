// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { type SearchQuery, type TestLogger } from "@paperback/types";

import { Mgeko } from "../Mgeko/main.js";
import { type SearchMetadata } from "../Mgeko/models.js";
import sourceInfo from "../Mgeko/pbconfig.js";
import { TestSuite, registerDefaultTests } from "./suite.js";

export async function runTests(logger: TestLogger) {
  const suite = new TestSuite("Mgeko tests", logger);
  registerDefaultTests(suite, Mgeko, sourceInfo);

  // Additional checks for this standalone repository: ensure the page list is
  // not empty, and cover text-search and featured browsing.
  suite.test("chapter contains page URLs", async () => {
    const details = suite.state["ChapterProviding.getChapterDetails"] as
      | { pages?: unknown[] }
      | undefined;
    if (
      !details?.pages?.length ||
      !details.pages.every((page) => typeof page === "string" && /^https?:\/\//.test(page))
    ) {
      throw new Error("Chapter did not return usable image URLs.");
    }
  });
  suite.test("text search returns results", async () => {
    const result = await Mgeko.getSearchResults({ title: "One" }, undefined);
    if (!result.items.length) throw new Error("Text search returned no results.");
  });
  suite.test("discover sections use the requested order", async () => {
    const sections = await Mgeko.getDiscoverSections();
    const layout = sections.map((section) => section.title).join("|");
    if (layout !== "Trending Now|New Series|Latest Updates|Genres") {
      throw new Error(`Unexpected Discover layout: ${layout}`);
    }
  });

  for (const [id, itemType] of [
    ["trending_now", "featuredCarouselItem"],
    ["new_series", "prominentCarouselItem"],
    ["latest_updates", "simpleCarouselItem"],
  ] as const) {
    suite.test(`${id} returns the correct carousel items`, async () => {
      const section = (await Mgeko.getDiscoverSections()).find((item) => item.id === id);
      if (!section) throw new Error(`No section found: ${id}`);
      const result = await Mgeko.getDiscoverSectionItems(section, undefined);
      if (!result.items.length || result.items.some((item) => item.type !== itemType)) {
        throw new Error(`Missing or incorrect carousel results: ${id}`);
      }
    });
  }

  suite.test("genre section contains live genre choices", async () => {
    const result = await Mgeko.getGenreSectionItems();
    if (result.items.length < 10) throw new Error("Incomplete genre list.");
    for (const name of ["Action", "Romance", "Martial Arts"]) {
      const item = result.items.find(
        (item) => item.type === "genresCarouselItem" && item.name === name,
      );
      if (!item) throw new Error(`Missing genre: ${name}`);
    }
  });

  // Simulate tapping a genre in Discover, then check that the first returned
  // series really has that genre on its detail page. Multi-word genres are included.
  for (const name of ["Action", "Romance", "Martial Arts"]) {
    suite.test(`genre tap filters to ${name}`, async () => {
      const result = await Mgeko.getGenreSectionItems();
      const item = result.items.find(
        (item) => item.type === "genresCarouselItem" && item.name === name,
      );
      if (!item || item.type !== "genresCarouselItem") throw new Error(`Missing genre: ${name}`);
      const filtered = await Mgeko.getSearchResults(
        item.searchQuery as SearchQuery<SearchMetadata>,
        undefined,
      );
      const first = filtered.items[0];
      if (!first) throw new Error(`No results for ${name}`);
      const details = await Mgeko.getMangaDetails(first.mangaId);
      const tags = details.mangaInfo.tagGroups?.flatMap((group) => group.tags) ?? [];
      if (!tags.some((tag) => tag.title === name)) {
        throw new Error(`First result does not have the requested genre: ${name}`);
      }
    });
  }

  await suite.run();
}
