"use client";

import { Search, Filter, ChevronDown, Check, X } from "lucide-react";

interface KnowledgeToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
  categories: string[];
  isCategoryMenuOpen: boolean;
  onToggleCategoryMenu: () => void;
  onCloseCategoryMenu: () => void;
}

export function KnowledgeToolbar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategorySelect,
  categories,
  isCategoryMenuOpen,
  onToggleCategoryMenu,
  onCloseCategoryMenu,
}: KnowledgeToolbarProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      {/* Search Input Filter */}
      <div className="relative w-full flex-1 sm:max-w-sm">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search sources by name or type..."
          aria-label="Search knowledge sources by name or type"
          className="h-10 w-full rounded-xl border border-secondary-50/10 bg-neutral-900/50 pl-10 pr-10 text-xs text-secondary-50 placeholder:text-neutral-500 transition-colors focus:border-secondary-500/60 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 sm:text-sm"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-secondary-50/10 hover:text-secondary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500/60"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Filter by Category Button */}
      <div className="relative">
        <button
          type="button"
          onClick={onToggleCategoryMenu}
          aria-haspopup="menu"
          aria-expanded={isCategoryMenuOpen}
          className="inline-flex h-10 w-full items-center justify-between gap-2.5 rounded-xl border border-secondary-50/10 bg-neutral-900/50 px-3.5 text-xs font-semibold text-secondary-50 shadow-2xs transition-colors hover:border-secondary-50/25 hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500/60 sm:w-auto sm:justify-start sm:text-sm"
        >
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-neutral-500" aria-hidden="true" />
            <span>
              {selectedCategory === "all"
                ? "Filter by category"
                : selectedCategory}
            </span>
          </div>
          <ChevronDown
            aria-hidden="true"
            className={`h-3.5 w-3.5 text-neutral-500 transition-transform ${
              isCategoryMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Category Dropdown Menu */}
        {isCategoryMenuOpen && (
          <>
            <div className="fixed inset-0 z-30" onClick={onCloseCategoryMenu} />
            <div
              role="menu"
              className="absolute right-0 z-40 mt-1.5 w-48 rounded-xl border border-secondary-50/10 bg-neutral-900 p-1.5 text-xs shadow-xl animate-in fade-in zoom-in-95 duration-100 sm:text-sm"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onCategorySelect("all");
                  onCloseCategoryMenu();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-secondary-500/15 font-bold text-secondary-50"
                    : "text-secondary-100 hover:bg-secondary-50/10"
                }`}
              >
                <span>All Categories</span>
                {selectedCategory === "all" && (
                  <Check
                    className="h-3.5 w-3.5 text-secondary-400"
                    aria-hidden="true"
                  />
                )}
              </button>

              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onCategorySelect(cat);
                    onCloseCategoryMenu();
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                    selectedCategory.toLowerCase() === cat.toLowerCase()
                      ? "bg-secondary-500/15 font-bold text-secondary-50"
                      : "text-secondary-100 hover:bg-secondary-50/10"
                  }`}
                >
                  <span>{cat}</span>
                  {selectedCategory.toLowerCase() === cat.toLowerCase() && (
                    <Check
                      className="h-3.5 w-3.5 text-secondary-400"
                      aria-hidden="true"
                    />
                  )}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
