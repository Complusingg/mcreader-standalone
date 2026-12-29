// SPDX-License-Identifier: MIT
// Copyright 2024 Paperback Community. Adapted from Nicartjay/PaperbackExt.

import {
  AdvancedSearchForm,
  InputRow,
  Section,
  SelectRow,
  type JSONObject,
} from "@paperback/types";

export const GENRES = [
  {
    "id": "6",
    "title": "Action"
  },
  {
    "id": "7",
    "title": "Adventure"
  },
  {
    "id": "9",
    "title": "Comedy"
  },
  {
    "id": "11",
    "title": "Drama"
  },
  {
    "id": "12",
    "title": "Fantasy"
  },
  {
    "id": "15",
    "title": "Horror"
  },
  {
    "id": "16",
    "title": "Isekai"
  },
  {
    "id": "20",
    "title": "Mystery"
  },
  {
    "id": "23",
    "title": "Romance"
  },
  {
    "id": "25",
    "title": "Slice of Life"
  },
  {
    "id": "28",
    "title": "Thriller"
  }
];

export interface ComixSearchMeta extends JSONObject {
  genres: string[];
  minChap: string;
  maxChap: string;
}

export class ComixSearchForm extends AdvancedSearchForm {
  private minChap: string;
  private genres: string[];
  private maxChap: string;

  constructor(initialMeta?: ComixSearchMeta) {
    super();
    this.minChap = initialMeta?.minChap ?? "";
    this.genres = initialMeta?.genres ?? [];
    this.maxChap = initialMeta?.maxChap ?? "";
  }

  async updateGenres(value: string[]): Promise<void> { this.genres = value; this.reloadForm(); }

  async updateMinChap(value: string): Promise<void> {
    this.minChap = value;
    this.reloadForm();
  }

  async updateMaxChap(value: string): Promise<void> {
    this.maxChap = value;
    this.reloadForm();
  }

  getSearchQueryMetadata(): JSONObject {
    return {
      searchMeta: {
        genres: this.genres,
        minChap: this.minChap,
        maxChap: this.maxChap,
      } satisfies ComixSearchMeta,
    };
  }

  override getSections() {
    return [
      Section("filters", [
        SelectRow("genres", {title:"Genres", value:this.genres, options:GENRES, minItemCount:0, maxItemCount:GENRES.length, onValueChange: Application.Selector(this as ComixSearchForm, "updateGenres")}),
        InputRow("min_chap", {
          title: "Minimum Chapter Length",
          value: this.minChap,
          onValueChange: Application.Selector(
            this as ComixSearchForm,
            "updateMinChap",
          ),
        }),
        InputRow("max_chap", {
          title: "Maximum Chapter Length",
          value: this.maxChap,
          onValueChange: Application.Selector(
            this as ComixSearchForm,
            "updateMaxChap",
          ),
        }),
      ]),
    ];
  }
}

