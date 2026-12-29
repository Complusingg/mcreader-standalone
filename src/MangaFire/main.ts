// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  BasicRateLimiter,
  CookieStorageInterceptor,
  DiscoverSectionType,
  type AdvancedSearchForm,
  type Chapter,
  type ChapterDetails,
  type Cookie,
  type DiscoverSection,
  type DiscoverSectionItem,
  type ExtensionImpl,
  type Form,
  type PagedResults,
  type Request,
  type SearchQuery,
  type SearchResultItem,
  type SortingOption,
  type SourceManga,
} from "@paperback/types";

import { MangaFireAdvancedSearchForm } from "./forms/search";
import { getLanguages, getContentRatings, MangaFireSettingsForm } from "./forms/settings";
import {
  CHAPTER_PAGE_LIMIT,
  SORTS,
  TYPES,
  type ApiList,
  type ChapterItem,
  type ChapterPages,
  type PageMetadata,
  type SearchMetadata,
  type TitleDetails,
  type TitleItem,
} from "./models";
import { MangaFireInterceptor } from "./network";
import { parseChapters, parseMangaDetails, parseMangaList } from "./parsers";
import type MangaFireConfig from "./pbconfig";
import { fetchApi, type ApiRequest } from "./utils/webView";

class MangaFireExtension implements ExtensionImpl<typeof MangaFireConfig> {
  private requestManager = new MangaFireInterceptor("requestManager");
  private cookieStorageInterceptor = new CookieStorageInterceptor({
    storage: "stateManager",
  });
  private globalRateLimiter = new BasicRateLimiter("rateLimiter", {
    numberOfRequests: 20,
    bufferInterval: 5,
    ignoreImages: true,
  });

  async initialise(): Promise<void> {
    this.cookieStorageInterceptor.registerInterceptor();
    this.requestManager.registerInterceptor();
    this.globalRateLimiter.registerInterceptor();
  }

  async cloudflareBypassCompleted(
    _request: Request,
    cookies: Cookie[],
    _localStorage: Record<string, string>,
  ): Promise<void> {
    for (const cookie of cookies) {
      if (/^_{0,2}cf/.test(cookie.name)) this.cookieStorageInterceptor.setCookie(cookie);
    }
  }

  async getDiscoverSections(): Promise<DiscoverSection[]> {
    return [
      { id: "popular_section", title: "Most Recent Popular", type: DiscoverSectionType.featured },
      {
        id: "recommended",
        title: "Recommended for You",
        type: DiscoverSectionType.prominentCarousel,
      },
      { id: "updated_section", title: "Latest Updates", type: DiscoverSectionType.simpleCarousel },
    ];
  }

  async getDiscoverSectionItems(
    section: DiscoverSection,
    metadata?: PageMetadata,
  ): Promise<PagedResults<DiscoverSectionItem>> {
    if (section.id === "updated_section")
      return this.getMangaListSection(metadata, "chapter_updated_at", "simpleCarouselItem");
    if (section.id !== "popular_section" && section.id !== "recommended") return { items: [] };
    const popular = section.id === "popular_section";
    const seed = Application.getState("lastReadTitle");
    if (!popular && (typeof seed !== "string" || !seed))
      return this.getMangaListSection(metadata, "score", "prominentCarouselItem");
    const params = { content_ratings: getContentRatings(), types: TYPES.map((t) => t.id) };
    const [result] = await fetchApi<ApiList<TitleItem>>(
      this.cookieStorageInterceptor,
      this.globalRateLimiter,
      popular
        ? { path: "/titles/top", params: { ...params, type: "popular", days: 1, limit: 50 } }
        : { path: "/recommendations", params: { ...params, history: [seed], limit: 30 } },
    );
    const titles = result?.data ?? [];
    if (!titles.length)
      return this.getMangaListSection(
        metadata,
        popular ? "views_7d" : "score",
        popular ? "featuredCarouselItem" : "prominentCarouselItem",
      );
    return {
      items: parseMangaList(titles).map(
        ({ mangaId, title, imageUrl, subtitle, contentRating }) => ({
          type: popular ? "featuredCarouselItem" : "prominentCarouselItem",
          mangaId,
          title,
          imageUrl,
          subtitle,
          contentRating,
        }),
      ),
    };
  }

  private async getMangaListSection(
    metadata: PageMetadata | undefined,
    orderKey: string,
    itemType: "featuredCarouselItem" | "simpleCarouselItem" | "prominentCarouselItem",
  ): Promise<PagedResults<DiscoverSectionItem>> {
    const page = metadata?.page ?? 1;

    const [data] = await fetchApi<ApiList<TitleItem>>(
      this.cookieStorageInterceptor,
      this.globalRateLimiter,
      {
        path: "/titles",
        params: {
          content_ratings: getContentRatings(),
          order: { [orderKey]: "desc" },
          page,
          limit: 30,
        },
      },
    );

    const items = parseMangaList(data!.data).map(
      ({ subtitle, updatedAt, rank, metadata: _metadata, ...item }): DiscoverSectionItem =>
        itemType === "featuredCarouselItem"
          ? {
              type: itemType,
              ...item,
              supertitle: rank ? `Rank #${rank}` : undefined,
              infoItems:
                subtitle && updatedAt
                  ? [
                      { symbol: "book.fill", text: subtitle },
                      { symbol: "clock.fill", text: updatedAt },
                    ]
                  : subtitle
                    ? [{ symbol: "book.fill", text: subtitle }]
                    : undefined,
            }
          : {
              type: itemType,
              ...item,
              subtitle: [subtitle, updatedAt].filter(Boolean).join(" • ") || undefined,
            },
    );

    return {
      items,
      metadata: data!.meta?.has_more ? { page: page + 1 } : undefined,
    };
  }

  async getSettingsForm(): Promise<Form> {
    return new MangaFireSettingsForm();
  }

  async getAdvancedSearchForm(query: SearchQuery<SearchMetadata>): Promise<AdvancedSearchForm> {
    return new MangaFireAdvancedSearchForm(query);
  }

  async getSortingOptions(): Promise<SortingOption[]> {
    return SORTS;
  }

  async getSearchResults(
    query: SearchQuery<SearchMetadata>,
    metadata: PageMetadata | undefined,
    sortingOption?: SortingOption,
  ): Promise<PagedResults<SearchResultItem>> {
    const page = metadata?.page ?? 1;
    const meta = query.metadata ?? {};
    const params: Record<string, unknown> = {};

    if (query.title.trim()) params.keyword = query.title.trim();

    const genresIn: string[] = [];
    const genresEx: string[] = [];
    for (const [id, value] of Object.entries(meta.genres ?? {})) {
      (value === "excluded" ? genresEx : genresIn).push(id);
    }
    if (genresIn.length > 0) params.genres_in = genresIn;
    if (genresEx.length > 0) params.genres_ex = genresEx;
    if (genresIn.length > 0 && !(meta.genreMode ?? true)) params.genres_mode = "or";

    const arrayFilters = {
      types: meta.types,
      theme_ids: meta.themes,
      demographics: meta.demographics,
      statuses: meta.statuses,
    };
    for (const [key, values] of Object.entries(arrayFilters)) {
      if (values?.length) params[key] = values;
    }

    params.content_ratings = meta.content_ratings?.length
      ? meta.content_ratings
      : getContentRatings();

    const valueFilters = {
      year_from: meta.yearFrom,
      year_to: meta.yearTo,
      min_chap: meta.minChapters,
    };
    for (const [key, value] of Object.entries(valueFilters)) {
      if (value?.trim()) params[key] = value.trim();
    }

    const [orderKey, direction] = (sortingOption?.id ?? "relevance:desc").split(":");
    params.order = { [orderKey!]: direction };
    params.page = page;
    params.limit = 30;

    const [data] = await fetchApi<ApiList<TitleItem>>(
      this.cookieStorageInterceptor,
      this.globalRateLimiter,
      { path: "/titles", params },
    );

    return {
      items: parseMangaList(data!.data),
      metadata: data!.meta?.has_more ? { page: page + 1 } : undefined,
    };
  }

  async getMangaDetails(mangaId: string): Promise<SourceManga> {
    const [data] = await fetchApi<{ data: TitleDetails }>(
      this.cookieStorageInterceptor,
      this.globalRateLimiter,
      {
        path: `/titles/${mangaId}`,
      },
    );

    return parseMangaDetails(data!.data, mangaId);
  }

  async getChapters(sourceManga: SourceManga): Promise<Chapter[]> {
    const languages = getLanguages();
    const chapterRequest = (language: string, page: number, withTotal = false): ApiRequest => ({
      path: `/titles/${sourceManga.mangaId}/chapters`,
      params: {
        language,
        order: "desc",
        page,
        limit: CHAPTER_PAGE_LIMIT,
        ...(withTotal && { with_total: 1 }),
      },
    });

    // Only `with_total` responses report `last_page`, so the first pages are fetched up front to let
    // every remaining page be signed in one batch.
    const firstPages = await fetchApi<ApiList<ChapterItem>>(
      this.cookieStorageInterceptor,
      this.globalRateLimiter,
      ...languages.map((language) => chapterRequest(language, 1, true)),
    );

    const rest = languages.flatMap((language, i) =>
      Array.from({ length: (firstPages[i]!.meta?.last_page ?? 1) - 1 }, (_, n) => ({
        language,
        page: n + 2,
      })),
    );
    const restPages =
      rest.length > 0
        ? await fetchApi<ApiList<ChapterItem>>(
            this.cookieStorageInterceptor,
            this.globalRateLimiter,
            ...rest.map(({ language, page }) => chapterRequest(language, page)),
          )
        : [];

    return [
      ...languages.flatMap((language, i) =>
        parseChapters(firstPages[i]!.data, sourceManga, language),
      ),
      ...rest.flatMap(({ language }, i) =>
        parseChapters(restPages[i]!.data, sourceManga, language),
      ),
    ];
  }

  async getChapterDetails(chapter: Chapter): Promise<ChapterDetails> {
    const [data] = await fetchApi<{ data: ChapterPages }>(
      this.cookieStorageInterceptor,
      this.globalRateLimiter,
      {
        path: `/chapters/${chapter.chapterId}`,
      },
    );

    if (data?.data.pages.items.length)
      Application.setState(chapter.sourceManga.mangaId, "lastReadTitle");
    return {
      mangaId: chapter.sourceManga.mangaId,
      id: chapter.chapterId,
      pages: data!.data.pages.items.map((page) => page.url),
    };
  }
}

export const MangaFire = new MangaFireExtension();
