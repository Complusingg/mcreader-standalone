// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { type TestLogger } from "@paperback/types";

import { QiScans } from "../QiScans/main.js";
import sourceInfo from "../QiScans/pbconfig.js";
import { TestSuite, registerDefaultTests } from "./suite.js";

export async function runTests(logger: TestLogger) {
  const suite = new TestSuite("QiScans tests", logger);
  registerDefaultTests(suite, QiScans, sourceInfo);

  suite.test("Discover returns series", async () => {
    const sections = await QiScans.getDiscoverSections();
    const section = sections[0];
    if (!section) throw new Error("No sections");
    const results = await QiScans.getDiscoverSectionItems(section, undefined);
    if (!results.items.length) throw new Error("No series in " + section.title);
  });
  suite.test("chapter returns pages", async () => {
    const details = suite.state["ChapterProviding.getChapterDetails"] as { pages?: unknown[] } | undefined;
    if (!details?.pages?.length) throw new Error("No chapter pages");
  });
  await suite.run();
}
