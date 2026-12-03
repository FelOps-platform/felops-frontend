"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export function AppFrame({
  sidebar,
  children,
}: {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const closeMobileSidebar = () => setIsMobileSidebarOpen(false);

  const handleSidebarClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("a")) {
      closeMobileSidebar();
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-secondary-950 text-secondary-50">
      {/* Mobile backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}

      {/* Sidebar: fixed drawer on mobile, permanent column on desktop */}
      <div
        id="workspace-sidebar"
        onClick={handleSidebarClick}
        className={`fixed inset-y-0 left-0 z-50 block w-70 max-w-[85vw] shrink-0 overflow-hidden bg-secondary-950 transition-transform duration-300 ease-in-out md:static md:block md:w-70 md:max-w-none md:translate-x-0 ${
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebar}

        {/* Mobile-only close control */}
        <button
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
        <div className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-secondary-50/10 bg-secondary-950/95 px-4 backdrop-blur-sm md:hidden">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-secondary-50 transition-colors hover:bg-secondary-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 md:hidden"
            aria-label="Open sidebar"
            aria-expanded={isMobileSidebarOpen}
            aria-controls="workspace-sidebar"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-2 transition-opacity hover:opacity-90"
          >
            <span className="relative block h-7 w-7 shrink-0">
              <Image
                src="/Logo.png"
                alt="FelOps Logo"
                fill
                priority
                className="object-contain"
              />
            </span>
            <span className="text-sm font-bold tracking-tight text-secondary-50">
              FelOps
            </span>
          </Link>
        </div>

        <div className="flex-1 p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
