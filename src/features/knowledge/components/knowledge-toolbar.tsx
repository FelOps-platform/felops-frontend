"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { Check, ChevronDown, Filter, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_SEARCH_LENGTH } from "../constants";
import type { KnowledgeType } from "../types";

interface KnowledgeToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchFocus?: () => void;
  onSearchBlur?: () => void;
  selectedType: KnowledgeType | "all";
  onTypeSelect: (type: KnowledgeType | "all") => void;
  categories: readonly KnowledgeType[];
  isTypeMenuOpen: boolean;
  onToggleTypeMenu: () => void;
  onCloseTypeMenu: () => void;
}

export function KnowledgeToolbar({
  searchQuery,
  onSearchChange,
  onSearchFocus,
  onSearchBlur,
  selectedType,
  onTypeSelect,
  categories,
  isTypeMenuOpen,
  onToggleTypeMenu,
  onCloseTypeMenu,
}: KnowledgeToolbarProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isTypeMenuOpen) return;

    const firstItem = menuRef.current?.querySelector<HTMLElement>(
      '[role="menuitemradio"]',
    );
    firstItem?.focus();
  }, [isTypeMenuOpen]);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onCloseTypeMenu();
      triggerRef.current?.focus();
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    event.preventDefault();
    const menuItems = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitemradio"]',
      ) ?? [],
    );

    if (menuItems.length === 0) return;

    const currentIndex = menuItems.indexOf(
      document.activeElement as HTMLElement,
    );
    const nextIndex =
      currentIndex === -1
        ? event.key === "ArrowDown"
          ? 0
          : menuItems.length - 1
        : (currentIndex +
            (event.key === "ArrowDown" ? 1 : -1) +
            menuItems.length) %
          menuItems.length;

    menuItems[nextIndex]?.focus();
  };

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      {/* Search Input Filter */}
      <div className="relative w-full flex-1 sm:max-w-sm">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
          aria-hidden="true"
        />
        <Input
          type="text"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          onFocus={onSearchFocus}
          onBlur={onSearchBlur}
          placeholder="Search sources by name or description..."
          aria-label="Search knowledge sources by name or description"
          maxLength={MAX_SEARCH_LENGTH}
          className="h-10 pl-10 pr-10"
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

      {/* Filter by Type Button */}
      <div className="relative">
        <Button
          ref={triggerRef}
          variant="secondary"
          size="sm"
          onClick={onToggleTypeMenu}
          aria-haspopup="menu"
          aria-expanded={isTypeMenuOpen}
          className="h-10 w-full px-3.5 sm:w-auto"
        >
          <span className="flex w-full items-center justify-between gap-2.5 sm:w-auto sm:justify-start">
            <span className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-neutral-500" aria-hidden="true" />
              <span>
                {selectedType === "all"
                  ? "Filter by type"
                  : selectedType.toUpperCase()}
              </span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-3.5 w-3.5 text-neutral-500 transition-transform ${
                isTypeMenuOpen ? "rotate-180" : ""
              }`}
            />
          </span>
        </Button>

        {/* Type Dropdown Menu */}
        {isTypeMenuOpen && (
          <>
            <div className="fixed inset-0 z-30" onClick={onCloseTypeMenu} />
            <div
              ref={menuRef}
              role="menu"
              onKeyDown={handleMenuKeyDown}
              className="absolute right-0 z-40 mt-1.5 w-48 rounded-xl border border-secondary-50/10 bg-neutral-900 p-1.5 text-xs shadow-xl animate-in fade-in zoom-in-95 duration-100 sm:text-sm"
            >
              <button
                type="button"
                role="menuitemradio"
                aria-checked={selectedType === "all"}
                onClick={() => {
                  onTypeSelect("all");
                  onCloseTypeMenu();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                  selectedType === "all"
                    ? "bg-secondary-500/15 font-bold text-secondary-50"
                    : "text-secondary-100 hover:bg-secondary-50/10"
                }`}
              >
                <span>All types</span>
                {selectedType === "all" && (
                  <Check
                    className="h-3.5 w-3.5 text-secondary-400"
                    aria-hidden="true"
                  />
                )}
              </button>

              {categories.map((type) => (
                <button
                  key={type}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selectedType === type}
                  onClick={() => {
                    onTypeSelect(type);
                    onCloseTypeMenu();
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                    selectedType === type
                      ? "bg-secondary-500/15 font-bold text-secondary-50"
                      : "text-secondary-100 hover:bg-secondary-50/10"
                  }`}
                >
                  <span>{type.toUpperCase()}</span>
                  {selectedType === type && (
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
