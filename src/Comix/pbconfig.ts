// SPDX-License-Identifier: MIT
// Copyright 2024 Paperback Community. Adapted from Nicartjay/PaperbackExt.

import { ContentRating, type ExtensionInfo, SourceIntents } from "@paperback/types";

export default {
  name: "Comix",
  description:
    "Comix - HTML scraper source (comix.ws). Converted from keiyoushi.",
  version: "1.0.0-alpha.2",
  icon: "icon.png",
  language: "en",
  contentRating: ContentRating.MATURE,
  capabilities: [
    SourceIntents.DISCOVER_SECTION_PROVIDING,
    SourceIntents.SEARCH_RESULT_PROVIDING,
    SourceIntents.CHAPTER_PROVIDING,
    SourceIntents.CLOUDFLARE_BYPASS_PROVIDING,
  ],
  badges: [{ label: "Mature", textColor: "#FFFFFF", backgroundColor: "#C62828" }, {label: "Device test", textColor: "#FFFFFF", backgroundColor: "#995F10"}],
  developers: [{ name: "nicartjay" }, { name: "keiyoushi" }],
} satisfies ExtensionInfo;

