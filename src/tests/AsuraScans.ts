import type { TestLogger } from "@paperback/types";
import { AsuraScans } from "../AsuraScans/main.js";
import sourceInfo from "../AsuraScans/pbconfig.js";
import { TestSuite, registerDefaultTests } from "./suite.js";
export async function runTests(logger: TestLogger) {
  const suite = new TestSuite("AsuraScans tests", logger);
  registerDefaultTests(suite, AsuraScans, sourceInfo);
  suite.test("Discover returns series", async () => {
    const sections = await AsuraScans.getDiscoverSections();
    const section = sections[0];
    if (!section) throw new Error("No sections");
    const results = await AsuraScans.getDiscoverSectionItems(section, undefined);
    if (!results.items.length) throw new Error("No series in " + section.title);
  });
  suite.test("New Series cover downloads as an image", async () => {
    const section = (await AsuraScans.getDiscoverSections())[1]!;
    const first = (await AsuraScans.getDiscoverSectionItems(section, undefined)).items[0];
    if (first?.type !== "prominentCarouselItem" || !first.imageUrl) throw new Error("Missing cover");
    const [response, bytes] = await Application.scheduleRequest({url: first.imageUrl, method: "GET"});
    if (response.status !== 200 || !response.headers?.["content-type"]?.startsWith("image/") || !bytes.byteLength) {
      throw new Error("Invalid cover response " + response.status);
    }
  });
  suite.test("chapter returns pages", async () => {
    const details = suite.state["ChapterProviding.getChapterDetails"] as { pages?: unknown[] } | undefined;
    if (!details?.pages?.length) throw new Error("No chapter pages");
  });

  suite.test("uniform Discover layout", async () => {
    const sections = await AsuraScans.getDiscoverSections();
    if (sections.map((section) => section.title).join("|") !== "Trending Now|New Series|Latest Updates|Genres") {
      throw new Error("Unexpected Discover section order");
    }
  });
  for (const [index, itemType] of [[0, "featuredCarouselItem"], [1, "prominentCarouselItem"], [2, "simpleCarouselItem"], [3, "genresCarouselItem"]] as const) {
    suite.test("Discover section " + (index + 1) + " has correct content", async () => {
      const section = (await AsuraScans.getDiscoverSections())[index];
      if (!section) throw new Error("No section");
      const data = await AsuraScans.getDiscoverSectionItems(section, undefined);
      if (index !== 3 && data.items.some(i => !("contentRating" in i) || i.contentRating !== sourceInfo.contentRating)) {
        throw new Error("Missing or inconsistent content rating in " + section.title);
      }
      if (!data.items.length || data.items.some(i => i.type !== itemType)) throw new Error("Empty or mismatched section: " + section.title);
    });
  }
  suite.test("Action genre filters real search results", async () => {
    const section = (await AsuraScans.getDiscoverSections())[3]!;
    const data = await AsuraScans.getDiscoverSectionItems(section, undefined);
    const item = data.items.find(g => g.type === "genresCarouselItem" && g.name.toLowerCase() === "action");
    if (!item || item.type !== "genresCarouselItem") throw new Error("Action genre missing");
    const result = await AsuraScans.getSearchResults(item.searchQuery as never, undefined, undefined);
    if (result.items.some(i => i.contentRating !== sourceInfo.contentRating)) throw new Error("Missing search rating");
    if (!result.items.length) throw new Error("Genre search is empty");
    const first = await AsuraScans.getMangaDetails(result.items[0]!.mangaId);
    const tags = first.mangaInfo.tagGroups?.flatMap(g=>g.tags) ?? [];
    if (!tags.some(t=>t.title.toLowerCase()==="action")) throw new Error("First result did not have Action genre");
  });
  suite.test("Romance genre filters real search results", async () => {
    const section = (await AsuraScans.getDiscoverSections())[3]!;
    const data = await AsuraScans.getDiscoverSectionItems(section, undefined);
    const item = data.items.find(g => g.type === "genresCarouselItem" && g.name.toLowerCase() === "romance");
    if (!item || item.type !== "genresCarouselItem") throw new Error("Romance genre missing");
    const result = await AsuraScans.getSearchResults(item.searchQuery as never, undefined, undefined);
    if (result.items.some(i => i.contentRating !== sourceInfo.contentRating)) throw new Error("Missing search rating");
    if (!result.items.length) throw new Error("Genre search is empty");
    const first = await AsuraScans.getMangaDetails(result.items[0]!.mangaId);
    const tags = first.mangaInfo.tagGroups?.flatMap(g=>g.tags) ?? [];
    if (!tags.some(t=>t.title.toLowerCase()==="romance")) throw new Error("First result did not have Romance genre");
  });
  await suite.run();
}
