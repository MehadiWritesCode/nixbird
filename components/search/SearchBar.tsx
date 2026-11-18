/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { MAX_QUERY_LEN } from "@/types/searchTypes";
import { IconSearch, IconClose } from "@/components/search/ui/SearchIcons";
import type { SearchBarProps } from "@/types/searchTypes";

export function SearchBar({
  inputRef,
  query,
  onQueryChange,
  onActionClick,
  onSubmit,
  actionLabel,
  inputId,
}: SearchBarProps) {
  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className="shrink-0 px-5 md:px-8 py-4 border-b border-stone-100 bg-white"
    >
      <div
        className="flex items-center gap-3 px-3"
        style={{ border: "1px solid #000000", height: "44px" }}
      >
        {/* label associates icon visually + semantically with the input */}
        <label
          htmlFor={inputId}
          className="shrink-0"
          style={{ color: "#000000" }}
        >
          <IconSearch />
          <span className="sr-only">Search</span>
        </label>

        <input
          ref={inputRef}
          id={inputId}
          type="search"
          inputMode="search"
          enterKeyHint="search"
          value={query}
          maxLength={MAX_QUERY_LEN}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search products…"
          style={{ color: "#000000" }}
          className="flex-1 outline-none bg-transparent text-[14px] tracking-wide font-light placeholder:text-[#000000] [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />

        <button
          type="button"
          onClick={onActionClick}
          aria-label={actionLabel}
          className="shrink-0 active:scale-95 transition-transform duration-100"
          style={{ color: "#000000" }}
        >
          <IconClose />
        </button>
      </div>
    </form>
  );
}
