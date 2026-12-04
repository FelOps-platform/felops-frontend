"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@/features/auth/components";
import { getWorkspacePath } from "../constants";
import { WorkspaceSwitcher } from "./workspace-switcher";
import {
  LayoutDashboard,
  Bot,
  Plug,
  BookOpen,
  MessageSquare,
  History,
  ShieldCheck,
  Settings,
  User,
  CreditCard,
} from "lucide-react";

interface WorkspaceSidebarProps {
  workspaceId: string;
  workspaceName?: string;
}

export function WorkspaceSidebarFallback() {
  return (
    <aside className="w-full h-screen bg-secondary-950 border-r border-secondary-50/10 flex flex-col justify-between shrink-0 select-none z-30">
      <div className="flex flex-col">
        {/* Brand Logo Header */}
        <div className="px-5 py-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
          >
            <div className="relative h-7 w-7 shrink-0">
              <Image
                src="/Logo.png"
                alt="FelOps Logo"
                fill
                priority
                className="object-contain"
              />
            </div>
            <div className="relative h-5 w-24 shrink-0">
              <Image
                src="/felops.svg"
                alt="FelOps"
                fill
                priority
                className="object-contain"
              />
            </div>
          </Link>
        </div>

        {/* Workspace Button Placeholder */}
        <div className="px-3 pt-3 pb-2">
          <div className="w-full h-12 rounded-xl bg-neutral-900 border border-secondary-50/20 animate-pulse" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5 sidebar-scroll">
        <div className="space-y-2">
          <div className="h-3 w-16 bg-neutral-800 rounded animate-pulse" />
          <div className="space-y-1">
            <div className="h-10 w-full bg-neutral-900/60 rounded-xl animate-pulse" />
            <div className="h-10 w-full bg-neutral-900/60 rounded-xl animate-pulse" />
            <div className="h-10 w-full bg-neutral-900/60 rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    </aside>
  );
}

function WorkspaceSidebarContent({
  workspaceId,
  workspaceName,
}: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const workspacePath = getWorkspacePath(workspaceId);

  const activeWorkspaceName = workspaceName || "Workspace";

  return (
    <aside className="w-full h-screen bg-secondary-950 border-r border-secondary-50/10 flex flex-col justify-between shrink-0 select-none z-30">
      <div className="flex flex-col">
        {/* Brand Logo Header */}
        <div className="px-5 py-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
          >
            <div className="relative h-7 w-7 shrink-0">
              <Image
                src="/Logo.png"
                alt="FelOps Logo"
                fill
                priority
                className="object-contain"
              />
            </div>
            <div className="relative h-5 w-24 shrink-0">
              <Image
                src="/felops.svg"
                alt="FelOps"
                fill
                priority
                className="object-contain"
              />
            </div>
          </Link>
        </div>

        {/* Workspace Switcher */}
        <div className="px-3 pt-3 pb-2">
          <WorkspaceSwitcher
            currentWorkspace={{ id: workspaceId, name: activeWorkspaceName }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5 sidebar-scroll">
        {/* Group 1: Workspace */}
        <div className="space-y-1">
          <p className="px-3 py-1 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
            Workspace
          </p>
          <nav className="space-y-0.5">
            <Link
              href={workspacePath}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 ${
                pathname === workspacePath
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:bg-neutral-800/60 hover:text-secondary-50"
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>Dashboard</span>
            </Link>

            <Link
              href={`${workspacePath}/agents`}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 ${
                pathname.startsWith(`${workspacePath}/agents`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:bg-neutral-800/60 hover:text-secondary-50"
              }`}
            >
              <Bot className="w-4 h-4 shrink-0" />
              <span>Agents</span>
            </Link>

            <Link
              href={`${workspacePath}/integrations`}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 ${
                pathname.startsWith(`${workspacePath}/integrations`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:bg-neutral-800/60 hover:text-secondary-50"
              }`}
            >
              <Plug className="w-4 h-4 shrink-0" />
              <span>Integrations & Actions</span>
            </Link>

            <Link
              href={`${workspacePath}/knowledge`}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 ${
                pathname.startsWith(`${workspacePath}/knowledge`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:bg-neutral-800/60 hover:text-secondary-50"
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Knowledge</span>
            </Link>

            <Link
              href={`${workspacePath}/conversations`}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 ${
                pathname.startsWith(`${workspacePath}/conversations`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:bg-neutral-800/60 hover:text-secondary-50"
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>Conversations</span>
            </Link>

            <Link
              href={`${workspacePath}/audit-trail`}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 ${
                pathname.startsWith(`${workspacePath}/audit-trail`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:bg-neutral-800/60 hover:text-secondary-50"
              }`}
            >
              <History className="w-4 h-4 shrink-0" />
              <span>Audit trail</span>
            </Link>
          </nav>
        </div>

        {/* Group 2: Workspace Management */}
        <div className="space-y-1">
          <p className="px-3 py-1 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
            Workspace Management
          </p>
          <nav className="space-y-0.5">
            <Link
              href={`${workspacePath}/policies`}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 ${
                pathname.startsWith(`${workspacePath}/policies`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:bg-neutral-800/60 hover:text-secondary-50"
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Policies & Permissions</span>
            </Link>

            <Link
              href={`${workspacePath}/settings`}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 ${
                pathname.startsWith(`${workspacePath}/settings`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:bg-neutral-800/60 hover:text-secondary-50"
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Workspace settings</span>
            </Link>
          </nav>
        </div>

        {/* Group 3: Account */}
        <div className="space-y-1">
          <p className="px-3 py-1 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
            Account
          </p>
          <nav className="space-y-0.5">
            <Link
              href="/account/profile"
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 ${
                pathname.startsWith("/account/profile")
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:bg-neutral-800/60 hover:text-secondary-50"
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Profile & Account</span>
            </Link>

            <Link
              href="/account/billing"
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 ${
                pathname.startsWith("/account/billing")
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:bg-neutral-800/60 hover:text-secondary-50"
              }`}
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              <span>Billing</span>
            </Link>

            <SignOutButton className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm text-secondary-50 hover:bg-neutral-800/60 transition-colors disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500" />
          </nav>
        </div>
      </div>
    </aside>
  );
}

export function WorkspaceSidebar(props: WorkspaceSidebarProps) {
  return (
    <Suspense fallback={<WorkspaceSidebarFallback />}>
      <WorkspaceSidebarContent {...props} />
    </Suspense>
  );
}

export default WorkspaceSidebar;
