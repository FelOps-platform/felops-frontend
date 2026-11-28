"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { RESET_TOKEN_STORAGE_KEY, signOut } from "@/features/auth";
import { logoutAction } from "@/features/auth/actions";

export interface SignOutButtonProps {
  className?: string;
}

export function SignOutButton({ className }: SignOutButtonProps) {
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      await signOut();
    } catch (err) {
      console.error(err);
    } finally {
      window.sessionStorage.removeItem(RESET_TOKEN_STORAGE_KEY);
    }

    await logoutAction();
  };

  return (
    <button
      type="button"
      onClick={() => void handleSignOut()}
      disabled={isSigningOut}
      className={
        className ??
        "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-neutral-300 hover:text-secondary-50 bg-neutral-900/60 hover:bg-neutral-800 border border-secondary-50/15 transition-colors disabled:opacity-50 cursor-pointer"
      }
    >
      <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
    </button>
  );
}
