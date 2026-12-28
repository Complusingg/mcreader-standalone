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
  suite.test("chapter returns pages", async () => {
    const details = suite.state["ChapterProviding.getChapterDetails"] as { pages?: unknown[] } | undefined;
    if (!details?.pages?.length) throw new Error("No chapter pages");
  });
  await suite.run();
}
