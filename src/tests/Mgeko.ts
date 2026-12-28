// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { type TestLogger } from "@paperback/types";

import { Mgeko } from "../Mgeko/main.js";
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
  suite.test("featured browse returns results", async () => {
    const section = (await Mgeko.getDiscoverSections())[0];
    if (!section) throw new Error("No discover section was provided.");
    const result = await Mgeko.getDiscoverSectionItems(section, undefined);
    if (!result.items.length) throw new Error("Discover section returned no results.");
  });

  await suite.run();
}
