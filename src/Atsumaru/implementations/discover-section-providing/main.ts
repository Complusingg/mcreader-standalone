// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { DiscoverSection, DiscoverSectionItem, PagedResults } from "@paperback/types";
import { DiscoverSectionType } from "@paperback/types";

import { fetchHomeItems } from "../../services/network";
import { SearchProvider } from "../search-results-providing/main";
import { parseContentRating } from "../shared/parsers";
import { buildThumbnailUrl, getContentTypeLabel } from "../shared/utils";

export class DiscoverProvider {
  async getDiscoverSections(): Promise<DiscoverSection[]> {
    return [
      { id: "popular", title: "Trending Now", type: DiscoverSectionType.featured },
      { id: "recently-added", title: "New Series", type: DiscoverSectionType.prominentCarousel },
      { id: "recently-updated", title: "Latest Updates", type: DiscoverSectionType.simpleCarousel },
      { id: "genres", title: "Genres", type: DiscoverSectionType.genres },
    ];
  }
  async getDiscoverSectionItems(
    section: DiscoverSection,
    metadata?: { page?: number },
  ): Promise<PagedResults<DiscoverSectionItem>> {
    if (section.id === "genres") {
      const tags = (await new SearchProvider().getSearchFilters()).find((f) => f.id === "tags");
      if (tags?.type !== "multiselect") return { items: [] };
      return {
        items: tags.options
          .filter((t) => t.id && t.value)
          .sort((a, b) => a.value.localeCompare(b.value))
          .map((t) => ({
            type: "genresCarouselItem",
            name: t.value,
            searchQuery: { title: "", metadata: [{ id: "tags", value: { [t.id]: "included" } }] },
          })),
      };
    }
    const page = metadata?.page ?? 0;
    const trending = section.id === "popular",
      recent = section.id === "recently-added";
    const result = await fetchHomeItems(
      trending ? "popular" : recent ? "recentlyAdded" : "recentlyUpdated",
      page,
      trending ? { timeframe: "daily" } : {},
    );
    const items: DiscoverSectionItem[] = result.items.map((item) => ({
      type: trending
        ? "featuredCarouselItem"
        : recent
          ? "prominentCarouselItem"
          : "simpleCarouselItem",
      mangaId: item.id,
      title: item.title,
      imageUrl: buildThumbnailUrl(item.mediumImage ?? item.smallImage ?? item.image),
      subtitle: getContentTypeLabel(item),
      contentRating: parseContentRating(item.isAdult, item.mbContentRating),
    }));
    return { items, metadata: result.hasMore ? { page: page + 1 } : undefined };
  }
}
