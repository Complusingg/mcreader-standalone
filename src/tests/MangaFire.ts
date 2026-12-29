// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { type TestLogger } from "@paperback/types";

import { MangaFire } from "../MangaFire/main.js";
import sourceInfo from "../MangaFire/pbconfig.js";
import { TestSuite, registerDefaultTests } from "./suite.js";

export async function runTests(logger: TestLogger) {
  const suite = new TestSuite("MangaFire tests", logger);
  registerDefaultTests(suite, MangaFire, sourceInfo);

  suite.test("MangaFire Discover layout", async () => {
    const sections = await MangaFire.getDiscoverSections();
    if (
      sections.map((section) => section.title).join("|") !==
      "Most Recent Popular|Recommended for You|Latest Updates"
    ) {
      throw new Error("Unexpected Discover section order");
    }
  });
  for (const [index, itemType] of [
    [0, "featuredCarouselItem"],
    [1, "prominentCarouselItem"],
    [2, "simpleCarouselItem"],
  ] as const) {
    suite.test("Discover section " + (index + 1) + " has correct content", async () => {
      const section = (await MangaFire.getDiscoverSections())[index];
      if (!section) throw new Error("No section");
      const data = await MangaFire.getDiscoverSectionItems(section, undefined);
      if (!data.items.length || data.items.some((i) => i.type !== itemType))
        throw new Error("Empty or mismatched section: " + section.title);
    });
  }
  await suite.run();
}
