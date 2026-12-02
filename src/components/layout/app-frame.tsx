"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mediaQuery.matches);

    update();
    mediaQuery.addEventListener("change", update);

    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

export function AppFrame({
  sidebar,
  children,
}: {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const isDesktop = useIsDesktop();

  const sidebarRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  const isSidebarVisible = isDesktop
    ? isDesktopSidebarOpen
    : isMobileSidebarOpen;

  useEffect(() => {
    if (!isMobileSidebarOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileSidebarOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    sidebarRef.current?.querySelector<HTMLElement>("a, button")?.focus();

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileSidebarOpen]);

  const closeMobileSidebar = () => {
    setIsMobileSidebarOpen(false);
    mobileMenuButtonRef.current?.focus();
  };

  const handleSidebarClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("a")) {
      setIsMobileSidebarOpen(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-secondary-950 text-secondary-50">
      {/* Mobile overlay */}
      <button
        type="button"
        aria-label="Close sidebar"
        aria-hidden={!isMobileSidebarOpen}
        tabIndex={isMobileSidebarOpen ? 0 : -1}
        onClick={closeMobileSidebar}
        className={`fixed inset-0 z-40 bg-secondary-950/70 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          isMobileSidebarOpen
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Sidebar: overlay on mobile, collapsible column on desktop */}
      <div
        id="workspace-sidebar"
        ref={sidebarRef}
        onClick={handleSidebarClick}
        aria-hidden={!isSidebarVisible}
        inert={!isSidebarVisible}
        className={`fixed inset-y-0 left-0 z-50 w-70 max-w-[85vw] shrink-0 overflow-hidden transition-[width,transform] duration-300 ease-in-out md:static md:translate-x-0 ${
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } ${isDesktopSidebarOpen ? "md:w-70" : "md:w-0"}`}
      >
        {sidebar}
      </div>

      <main className="flex min-w-0 flex-1 flex-col overflow-y-auto scrollbar-thin scrollbar-thumb-secondary-900">
        <div className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 bg-secondary-950/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          {/* Mobile hamburger */}
          <button
            ref={mobileMenuButtonRef}
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-neutral-300 transition-colors hover:bg-secondary-900 hover:text-secondary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 md:hidden"
            aria-label="Open sidebar"
            aria-expanded={isMobileSidebarOpen}
            aria-controls="workspace-sidebar"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={() => setIsDesktopSidebarOpen((open) => !open)}
            className="hidden h-9 w-9 items-center justify-center rounded-xl text-neutral-300 transition-colors hover:bg-secondary-900 hover:text-secondary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 md:inline-flex"
            aria-label={
              isDesktopSidebarOpen ? "Collapse sidebar" : "Expand sidebar"
            }
            aria-expanded={isDesktopSidebarOpen}
            aria-controls="workspace-sidebar"
          >
            {isDesktopSidebarOpen ? (
              <PanelLeftClose className="h-5 w-5" aria-hidden="true" />
            ) : (
              <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex-1 p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
