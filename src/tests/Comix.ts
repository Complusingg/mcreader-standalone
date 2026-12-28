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
  await suite.run();
}
