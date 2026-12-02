"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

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
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const isDesktop = useIsDesktop();

  const sidebarRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileCloseButtonRef = useRef<HTMLButtonElement>(null);

  // The sidebar is always visible on desktop and only visible on mobile when open.
  const isSidebarVisible = isDesktop || isMobileSidebarOpen;

  useEffect(() => {
    if (!isMobileSidebarOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileSidebarOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    mobileCloseButtonRef.current?.focus();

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
      {/* Mobile backdrop */}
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

      {/* Sidebar: fixed drawer on mobile, permanent column on desktop */}
      <div
        id="workspace-sidebar"
        ref={sidebarRef}
        onClick={handleSidebarClick}
        aria-hidden={!isSidebarVisible}
        inert={!isSidebarVisible}
        className={`fixed inset-y-0 left-0 z-50 block w-70 max-w-[85vw] shrink-0 overflow-hidden bg-secondary-950 transition-transform duration-300 ease-in-out md:static md:z-auto md:block md:w-70 md:max-w-none md:translate-x-0 ${
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebar}

        {/* Mobile-only close control */}
        <button
          ref={mobileCloseButtonRef}
          type="button"
          onClick={closeMobileSidebar}
          className="absolute right-4 top-4 z-50 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-secondary-50/10 bg-secondary-900/95 text-secondary-50 shadow-sm transition-colors hover:bg-secondary-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 md:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <main className="flex min-w-0 flex-1 flex-col overflow-y-auto scrollbar-thin scrollbar-thumb-secondary-900">
        {/* Mobile header */}
        <div className="sticky top-0 z-30 flex h-14 shrink-0 items-center border-b border-secondary-50/10 bg-secondary-950/95 px-4 backdrop-blur-sm md:hidden">
          <button
            ref={mobileMenuButtonRef}
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-secondary-50/15 bg-secondary-900 px-3 text-sm font-semibold text-secondary-50 shadow-sm transition-colors hover:bg-secondary-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
            aria-label="Open sidebar"
            aria-expanded={isMobileSidebarOpen}
            aria-controls="workspace-sidebar"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
            <span>Menu</span>
          </button>
        </div>

        <div className="flex-1 p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
