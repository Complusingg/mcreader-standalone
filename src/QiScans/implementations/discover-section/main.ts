// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { DiscoverSection, DiscoverSectionItem, PagedResults, Request } from "@paperback/types";
import { DiscoverSectionType, URL } from "@paperback/types";

import { fetchJSON } from "../../services/network";
import { DOMAIN_API } from "../shared/models";
import type { QIScansHomeResponse, QIScansSeriesSearchResponse } from "../shared/models";
import { parseDiscoverItems } from "./parsers";
import { buildSearchFilters, parseSearchResults } from "../search-results/parsers";

export class DiscoverProvider {
  async getDiscoverSections(): Promise<DiscoverSection[]> {
    return [
      { id: "popular", title: "Trending Now", type: DiscoverSectionType.featured },
      { id: "new", title: "New Series", type: DiscoverSectionType.prominentCarousel },
      { id: "latest", title: "Latest Updates", type: DiscoverSectionType.simpleCarousel },
      { id: "genres", title: "Genres", type: DiscoverSectionType.genres },
    ];
  }

  async getDiscoverSectionItems(
    section: DiscoverSection,
    _metadata?: { page?: number },
  ): Promise<PagedResults<DiscoverSectionItem>> {
    if (section.id === "genres") {
      const genre = (await buildSearchFilters()).find((filter) => filter.id === "genre");
      if (!genre || genre.type !== "dropdown") return {items: []};
      return {items: genre.options.filter((g) => g.id).map((g) => ({
        type: "genresCarouselItem",
        name: g.value,
        searchQuery: {title: "", metadata: [{ id: "genre", value: g.id }]},
      }))};
    }
    if (section.id === "latest") {
      const page = _metadata?.page ?? 1;
      const url = new URL(DOMAIN_API).addPathComponent("v1").addPathComponent("series")
        .setQueryItem("page", String(page)).setQueryItem("perPage", "20").setQueryItem("sort", "latest").toString();
      const data = await fetchJSON<QIScansSeriesSearchResponse>({url, method: "GET"});
      return {items: parseSearchResults(data).map(({mangaId,title,imageUrl,subtitle,contentRating})=>({
        type: "simpleCarouselItem",mangaId,title,imageUrl,subtitle,contentRating
      })),metadata: (data.data?.length ?? 0) >= 20 ? {page: page+1} : undefined};
    }
    const url = new URL(DOMAIN_API).addPathComponent("v1").addPathComponent("home").toString();
    const request: Request = { url, method: "GET" };
    const data = await fetchJSON<QIScansHomeResponse>(request);
    const items = parseDiscoverItems(data, section.id);
    if (section.id === "popular") return {items: items.flatMap((i) => i.type === "prominentCarouselItem" ? [{ ...i, type: "featuredCarouselItem" as const, supertitle: i.subtitle }] : [])};

    return {
      items,
      metadata: undefined,
    };
  }
}
