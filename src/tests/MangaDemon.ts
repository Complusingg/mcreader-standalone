// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { type TestLogger } from "@paperback/types";

import { MangaDemon } from "../MangaDemon/main.js";
import sourceInfo from "../MangaDemon/pbconfig.js";
import { TestSuite, registerDefaultTests } from "./suite.js";

export async function runTests(logger: TestLogger) {
  const suite = new TestSuite("MangaDemon tests", logger);
  registerDefaultTests(suite, MangaDemon, sourceInfo);

  suite.test("Discover returns series", async () => {
    const sections = await MangaDemon.getDiscoverSections();
    const section = sections[0];
    if (!section) throw new Error("No sections");
    const results = await MangaDemon.getDiscoverSectionItems(section, undefined);
    if (!results.items.length) throw new Error("No series in " + section.title);
  });
  suite.test("chapter returns pages", async () => {
    const details = suite.state["ChapterProviding.getChapterDetails"] as { pages?: unknown[] } | undefined;
    if (!details?.pages?.length) throw new Error("No chapter pages");
  });

  suite.test("uniform Discover layout", async () => {
    const sections = await MangaDemon.getDiscoverSections();
    if (sections.map((section) => section.title).join("|") !== "Trending Now|New Series|Latest Updates|Genres") {
      throw new Error("Unexpected Discover section order");
    }
  });
  for (const [index, itemType] of [[0, "featuredCarouselItem"], [1, "prominentCarouselItem"], [2, "simpleCarouselItem"], [3, "genresCarouselItem"]] as const) {
    suite.test("Discover section " + (index + 1) + " has correct content", async () => {
      const section = (await MangaDemon.getDiscoverSections())[index];
      if (!section) throw new Error("No section");
      const data = await MangaDemon.getDiscoverSectionItems(section, undefined);
      if (!data.items.length || data.items.some(i => i.type !== itemType)) throw new Error("Empty or mismatched section: " + section.title);
    });
  }
  suite.test("Action genre filters real search results", async () => {
    const section = (await MangaDemon.getDiscoverSections())[3]!;
    const data = await MangaDemon.getDiscoverSectionItems(section, undefined);
    const item = data.items.find(g => g.type === "genresCarouselItem" && g.name.toLowerCase() === "action");
    if (!item || item.type !== "genresCarouselItem") throw new Error("Action genre missing");
    const result = await MangaDemon.getSearchResults(item.searchQuery as never, undefined, undefined);
    if (!result.items.length) throw new Error("Genre search is empty");
    const first = await MangaDemon.getMangaDetails(result.items[0]!.mangaId);
    const tags = first.mangaInfo.tagGroups?.flatMap(g=>g.tags) ?? [];
    if (!tags.some(t=>t.title.toLowerCase()==="action")) throw new Error("First result did not have Action genre");
  });
  suite.test("Romance genre filters real search results", async () => {
    const section = (await MangaDemon.getDiscoverSections())[3]!;
    const data = await MangaDemon.getDiscoverSectionItems(section, undefined);
    const item = data.items.find(g => g.type === "genresCarouselItem" && g.name.toLowerCase() === "romance");
    if (!item || item.type !== "genresCarouselItem") throw new Error("Romance genre missing");
    const result = await MangaDemon.getSearchResults(item.searchQuery as never, undefined, undefined);
    if (!result.items.length) throw new Error("Genre search is empty");
    const first = await MangaDemon.getMangaDetails(result.items[0]!.mangaId);
    const tags = first.mangaInfo.tagGroups?.flatMap(g=>g.tags) ?? [];
    if (!tags.some(t=>t.title.toLowerCase()==="romance")) throw new Error("First result did not have Romance genre");
  });
  await suite.run();
}
