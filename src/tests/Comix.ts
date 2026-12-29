import type { TestLogger } from "@paperback/types";
import { Comix } from "../Comix/main.js";
import sourceInfo from "../Comix/pbconfig.js";
import { TestSuite, registerDefaultTests } from "./suite.js";
export async function runTests(logger: TestLogger) {
  const suite = new TestSuite("Comix tests", logger);
  registerDefaultTests(suite, Comix, sourceInfo, { mangaProviding: { getMangaDetails: ["6dmw8-crimson-reset"] } });
  suite.test("public homepage Discover sections return series", async () => {
    for (const section of await Comix.getDiscoverSections()) {
      const data = await Comix.getDiscoverSectionItems(section, undefined);
      if (!data.items.length) throw new Error("Empty section: " + section.title);
    }
  });
  suite.test("public series detail is populated", async () => {
    const info = await Comix.getMangaDetails("6dmw8-crimson-reset");
    if (info.mangaInfo.primaryTitle.toLowerCase() !== "crimson reset") throw new Error("Series title missing");
  });

  suite.test("uniform Discover layout", async () => {
    const sections = await Comix.getDiscoverSections();
    if (sections.map((section) => section.title).join("|") !== "Trending Now|New Series|Latest Updates|Genres") {
      throw new Error("Unexpected Discover section order");
    }
  });
  for (const [index, itemType] of [[0, "featuredCarouselItem"], [1, "prominentCarouselItem"], [2, "simpleCarouselItem"], [3, "genresCarouselItem"]] as const) {
    suite.test("Discover section " + (index + 1) + " has correct content", async () => {
      const section = (await Comix.getDiscoverSections())[index];
      if (!section) throw new Error("No section");
      const data = await Comix.getDiscoverSectionItems(section, undefined);
      if (!data.items.length || data.items.some(i => i.type !== itemType)) throw new Error("Empty or mismatched section: " + section.title);
    });
  }
  suite.test("Action genre filters real search results", async () => {
    const section = (await Comix.getDiscoverSections())[3]!;
    const data = await Comix.getDiscoverSectionItems(section, undefined);
    const item = data.items.find(g => g.type === "genresCarouselItem" && g.name.toLowerCase() === "action");
    if (!item || item.type !== "genresCarouselItem") throw new Error("Action genre missing");
    const result = await Comix.getSearchResults(item.searchQuery as never, undefined, undefined);
    if (!result.items.length) throw new Error("Genre search is empty");
    const first = await Comix.getMangaDetails(result.items[0]!.mangaId);
    const tags = first.mangaInfo.tagGroups?.flatMap(g=>g.tags) ?? [];
    if (!tags.some(t=>t.title.toLowerCase()==="action")) throw new Error("First result did not have Action genre");
  });
  suite.test("Romance genre filters real search results", async () => {
    const section = (await Comix.getDiscoverSections())[3]!;
    const data = await Comix.getDiscoverSectionItems(section, undefined);
    const item = data.items.find(g => g.type === "genresCarouselItem" && g.name.toLowerCase() === "romance");
    if (!item || item.type !== "genresCarouselItem") throw new Error("Romance genre missing");
    const result = await Comix.getSearchResults(item.searchQuery as never, undefined, undefined);
    if (!result.items.length) throw new Error("Genre search is empty");
    const first = await Comix.getMangaDetails(result.items[0]!.mangaId);
    const tags = first.mangaInfo.tagGroups?.flatMap(g=>g.tags) ?? [];
    if (!tags.some(t=>t.title.toLowerCase()==="romance")) throw new Error("First result did not have Romance genre");
  });
  suite.test("keyword search returns results", async () => {
    const data = await Comix.getSearchResults({title:"One"}, undefined);
    if (!data.items.length) throw Error("Blank keyword results");
  });
  await suite.run();
}
