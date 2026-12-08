"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal, Shield, Trash2 } from "lucide-react";
import type { KnowledgeItem } from "../types";
import { formatKnowledgeDate } from "../mappers";
import { getAvailabilityBadge, getTypeIcon } from "./knowledge-ui";

export interface KnowledgeTableProps {
  items: KnowledgeItem[];
  onOpenAvailability: (item: KnowledgeItem) => void;
  onOpenRemove: (item: KnowledgeItem) => void;
}

export function KnowledgeTable({
  items,
  onOpenAvailability,
  onOpenRemove,
}: KnowledgeTableProps) {
  // Action Menu Portal State & Refs
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  const triggerRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const menuRef = useRef<HTMLDivElement>(null);
  const firstMenuItemRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => {
    setActiveMenuId(null);
    setMenuPosition(null);
  }, []);

  const toggleMenu = useCallback(
    (id: number) => {
      if (activeMenuId === id) {
        closeMenu();
        return;
      }

      const btn = triggerRefs.current.get(id);
      if (btn) {
        const rect = btn.getBoundingClientRect();
        const menuWidth = 208; // 13rem = 208px
        const left = Math.max(16, rect.right + window.scrollX - menuWidth);
        const top = rect.bottom + window.scrollY + 6;
        setMenuPosition({ top, left });
        setActiveMenuId(id);
      }
    },
    [activeMenuId, closeMenu],
  );

  // Close menu on scroll or resize to prevent floating detaches
  useEffect(() => {
    if (!activeMenuId) return;

    const handleScrollOrResize = () => {
      closeMenu();
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [activeMenuId, closeMenu]);

  // Focus management when menu opens
  useEffect(() => {
    if (activeMenuId && firstMenuItemRef.current) {
      firstMenuItemRef.current.focus();
    }
  }, [activeMenuId]);

  // Keyboard navigation within the portal action menu
  const handleMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      const currentId = activeMenuId;
      closeMenu();
      if (currentId !== null) {
        triggerRefs.current.get(currentId)?.focus();
      }
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!menuRef.current) return;
      const buttons = Array.from(
        menuRef.current.querySelectorAll<HTMLButtonElement>(
          'button[role="menuitem"]',
        ),
      );
      const currentIndex = buttons.indexOf(
        document.activeElement as HTMLButtonElement,
      );
      const nextIndex =
        currentIndex === -1
          ? e.key === "ArrowDown"
            ? 0
            : buttons.length - 1
          : (currentIndex + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) %
            buttons.length;

      buttons[nextIndex]?.focus();
    }
  };

  const activeItem = items.find((i) => i.id === activeMenuId) || null;

  return (
    <div className="rounded-2xl relative overflow-hidden border border-neutral-200 bg-neutral-50">
      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead className="border-b border-neutral-200 bg-secondary-50">
            <tr className="text-sm font-medium text-neutral-700">
              <th scope="col" className="px-4 py-3.5">
                Source name
              </th>
              <th scope="col" className="px-4 py-3.5">
                Type
              </th>
              <th scope="col" className="px-4 py-3.5">
                Availability
              </th>
              <th scope="col" className="px-4 py-3.5">
                Created At
              </th>
              <th scope="col" className="px-4 py-3.5 text-end">
                <span>Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-sm">
            {items.map((item) => (
              <tr
                key={item.id}
                className="text-secondary-950 transition-colors hover:bg-neutral-200/50"
              >
                {/* Name with icon & description */}
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-secondary-500/20 bg-secondary-500/10 text-secondary-500">
                      {getTypeIcon(item.type)}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span
                        className="font-semibold text-secondary-950 truncate max-w-xs"
                        title={item.name}
                      >
                        {item.name}
                      </span>
                      <span className="text-xs text-neutral-500 truncate max-w-xs">
                        {item.description || item.type.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </td>

                {/* Type Badge */}
                <td className="px-4 py-4">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-neutral-200 text-neutral-800 border border-neutral-300">
                    {item.type.toUpperCase()}
                  </span>
                </td>

                {/* Availability Badge */}
                <td className="px-4 py-4">
                  <button
                    type="button"
                    onClick={() => onOpenAvailability(item)}
                    className="cursor-pointer hover:opacity-85 transition-opacity inline-flex focus:outline-none focus:ring-2 focus:ring-secondary-500/20 rounded-xl"
                    title="View availability details"
                  >
                    {getAvailabilityBadge(item.availability)}
                  </button>
                </td>

                {/* Created At */}
                <td className="px-4 py-4 text-neutral-600">
                  {formatKnowledgeDate(item.createdAt)}
                </td>

                {/* Actions Button */}
                <td className="px-4 py-4 text-end relative">
                  <button
                    ref={(el) => {
                      if (el) triggerRefs.current.set(item.id, el);
                      else triggerRefs.current.delete(item.id);
                    }}
                    type="button"
                    id={`trigger-${item.id}`}
                    aria-haspopup="menu"
                    aria-expanded={activeMenuId === item.id}
                    aria-controls={`menu-${item.id}`}
                    aria-label={`Actions for ${item.name}`}
                    onClick={() => toggleMenu(item.id)}
                    className={`p-1.5 rounded-lg text-secondary-950 transition-colors cursor-pointer inline-flex items-center justify-center ${
                      activeMenuId === item.id
                        ? "bg-neutral-300"
                        : "hover:bg-neutral-300/70"
                    }`}
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Action Menu Rendered via Portal into document.body */}
      {activeMenuId !== null &&
        menuPosition &&
        activeItem &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            {/* Backdrop to dismiss on outside click */}
            <div
              className="fixed inset-0 z-50 bg-transparent"
              onClick={closeMenu}
            />

            {/* Menu Popover Container */}
            <div
              ref={menuRef}
              role="menu"
              id={`menu-${activeMenuId}`}
              aria-labelledby={`trigger-${activeMenuId}`}
              onKeyDown={handleMenuKeyDown}
              style={{
                position: "absolute",
                top: `${menuPosition.top}px`,
                left: `${menuPosition.left}px`,
              }}
              className="z-50 w-52 rounded-xl bg-neutral-50 p-1.5 border border-neutral-300 text-secondary-950 shadow-xl animate-in fade-in zoom-in-95 duration-100"
            >
              {/* Availability Action */}
              <button
                ref={firstMenuItemRef}
                type="button"
                role="menuitem"
                tabIndex={0}
                onClick={() => {
                  closeMenu();
                  onOpenAvailability(activeItem);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-secondary-950 hover:bg-neutral-200/80 rounded-lg transition-colors cursor-pointer text-left focus:outline-none focus:bg-neutral-200"
              >
                <Shield className="w-3.5 h-3.5 text-secondary-600" />
                <span>View availability</span>
              </button>

              {/* Divider */}
              <div className="h-px bg-neutral-200 my-1" />

              {/* Remove Action */}
              <button
                type="button"
                role="menuitem"
                tabIndex={0}
                onClick={() => {
                  closeMenu();
                  onOpenRemove(activeItem);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-wrong-600 hover:bg-wrong-50 rounded-lg transition-colors cursor-pointer text-left focus:outline-none focus:bg-wrong-50"
              >
                <Trash2 className="w-3.5 h-3.5 text-wrong-600" />
                <span>Remove source</span>
              </button>
            </div>
          </>,
          document.body,
        )}
    </div>
  );
}

export default KnowledgeTable;
