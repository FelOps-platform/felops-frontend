"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import {
  AUTH_BROADCAST_CHANNEL,
  SIGN_IN_PATH,
  signOut,
} from "@/features/auth";
import { clearSessionAction } from "@/features/auth/actions";

export interface SignOutButtonProps {
  className?: string;
}

export function SignOutButton({ className }: SignOutButtonProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
    channel.onmessage = (event: MessageEvent<{ type?: string }>) => {
      if (event.data?.type === "SIGNED_OUT") {
        window.location.replace(SIGN_IN_PATH);
      }
    };
    return () => channel.close();
  }, []);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      await Promise.allSettled([signOut(), clearSessionAction()]);
      try {
        window.sessionStorage.clear();
      } catch {
        // Ignore storage restrictions
      }
      try {
        const channel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
        channel.postMessage({ type: "SIGNED_OUT" });
        channel.close();
      } catch {
        // Ignore if BroadcastChannel is unavailable
      }
      try {
        router.replace(SIGN_IN_PATH);
        router.refresh();
      } catch {
        window.location.replace(SIGN_IN_PATH);
        return;
      }
      window.setTimeout(() => {
        if (window.location.pathname !== SIGN_IN_PATH) {
          window.location.replace(SIGN_IN_PATH);
        }
      }, 1000);
    } finally {
      setIsSigningOut(false);
    }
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
