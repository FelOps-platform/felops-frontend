"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@/features/auth/components";
import { getWorkspaceInitials } from "../mappers";
import { getWorkspacePath } from "../constants";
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
  ChevronDown,
} from "lucide-react";

interface WorkspaceSidebarProps {
  workspaceId: string;
  workspaceName?: string;
  onWorkspaceClick?: () => void;
}

export function WorkspaceSidebarFallback() {
  return (
    <aside className="w-full h-screen bg-secondary-950 border-r border-secondary-50/10 flex flex-col justify-between shrink-0 select-none z-30">
      <div className="flex flex-col">
        {/* Brand Logo Header */}
        <div className="px-5 py-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-90"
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
          <div className="w-4/5 h-12 rounded-xl bg-neutral-900 border border-secondary-50/20 animate-pulse" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5 sidebar-scroll">
        <div className="space-y-2">
          <div className="h-3 w-16 bg-neutral-800 rounded animate-pulse" />
          <div className="space-y-1">
            <div className="h-10 w-4/5 bg-neutral-900/60 rounded-xl animate-pulse" />
            <div className="h-10 w-4/5 bg-neutral-900/60 rounded-xl animate-pulse" />
            <div className="h-10 w-4/5 bg-neutral-900/60 rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    </aside>
  );
}

function WorkspaceSidebarContent({
  workspaceId,
  workspaceName,
  onWorkspaceClick,
}: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const workspacePath = getWorkspacePath(workspaceId);

  const activeWorkspaceName = workspaceName || "Workspace";
  const workspaceInitials = getWorkspaceInitials(activeWorkspaceName);

  return (
    <aside className="w-full h-screen bg-secondary-950 border-r border-secondary-50/10 flex flex-col justify-between shrink-0 select-none z-30">
      <div className="flex flex-col">
        {/* Brand Logo Header */}
        <div className="px-5 py-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-90"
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

        {/* Workspace Button */}
        <div className="px-3 pt-3 pb-2">
          <button
            type="button"
            onClick={onWorkspaceClick}
            className="w-4/5 flex items-center justify-between p-3 rounded-xl bg-neutral-900
            border border-secondary-50 hover:border-secondary-50/40 hover:bg-neutral-900/70 
            transition-all text-left group cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-7 h-7 rounded-lg bg-secondary-500 border border-secondary-800
               text-secondary-50 font-bold text-[11px] flex items-center justify-center shrink-0"
              >
                {workspaceInitials}
              </div>
              <span className="text-xs font-semibold text-secondary-50 truncate">
                {activeWorkspaceName}
              </span>
            </div>
            <ChevronDown
              className="w-6 h-6 text-neutral-400 group-hover:text-secondary-50 
            transition-colors shrink-0 ml-1"
            />
          </button>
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
              className={`w-4/5 flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors ${
                pathname === workspacePath
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:text-secondary-50"
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>Dashboard</span>
            </Link>

            <Link
              href={`${workspacePath}/agents`}
              className={`w-4/5 flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors ${
                pathname.startsWith(`${workspacePath}/agents`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:text-secondary-50"
              }`}
            >
              <Bot className="w-4 h-4 shrink-0" />
              <span>Agents</span>
            </Link>

            <Link
              href={`${workspacePath}/integrations`}
              className={`w-4/5 flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors ${
                pathname.startsWith(`${workspacePath}/integrations`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:text-secondary-50"
              }`}
            >
              <Plug className="w-4 h-4 shrink-0" />
              <span>Integrations & Actions</span>
            </Link>

            <Link
              href={`${workspacePath}/knowledge`}
              className={`w-4/5 flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors ${
                pathname.startsWith(`${workspacePath}/knowledge`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:text-secondary-50"
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Knowledge</span>
            </Link>

            <Link
              href={`${workspacePath}/conversations`}
              className={`w-4/5 flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors ${
                pathname.startsWith(`${workspacePath}/conversations`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:text-secondary-50"
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>Conversations</span>
            </Link>

            <Link
              href={`${workspacePath}/audit-trail`}
              className={`w-4/5 flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors ${
                pathname.startsWith(`${workspacePath}/audit-trail`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:text-secondary-50"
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
              className={`w-4/5 flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors ${
                pathname.startsWith(`${workspacePath}/policies`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:text-secondary-50"
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Policies & Permissions</span>
            </Link>

            <Link
              href={`${workspacePath}/settings`}
              className={`w-4/5 flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors ${
                pathname.startsWith(`${workspacePath}/settings`)
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:text-secondary-50"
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
              className={`w-4/5 flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors ${
                pathname.startsWith("/account/profile")
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:text-secondary-50"
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Profile & Account</span>
            </Link>

            <Link
              href="/account/billing"
              className={`w-4/5 flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm transition-colors ${
                pathname.startsWith("/account/billing")
                  ? "bg-secondary-500 text-secondary-50 font-semibold"
                  : "text-secondary-50 hover:text-secondary-50"
              }`}
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              <span>Billing</span>
            </Link>

            <SignOutButton className="w-4/5 flex items-center gap-3 px-3 py-3 rounded-xl text-xs sm:text-sm text-secondary-50 hover:bg-neutral-900/60 transition-colors disabled:opacity-50 cursor-pointer" />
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
