"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { cn } from "@/lib/utils";

const btn = "rounded-lg bg-navy-900 px-5 py-2.5 font-heading text-base font-semibold text-white transition-colors hover:bg-navy-700";

/** One button: "Sign In" when logged out, an account dropdown when logged in. */
export default function UserMenu({ onNavigate, mobile }: { onNavigate?: () => void; mobile?: boolean }) {
  const { user, status, isAdmin, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (status === "loading") return <span className="block h-10 w-28" aria-hidden />;

  if (!user) {
    return (
      <Link href="/login" onClick={onNavigate} className={cn(btn, "inline-block", mobile && "w-full text-center")}>
        Sign In
      </Link>
    );
  }

  const done = () => {
    setOpen(false);
    onNavigate?.();
  };
  const itemCls = "flex w-full items-center gap-2 px-4 py-2.5 text-left font-semibold hover:bg-ice-50";

  return (
    <div ref={ref} className={cn("relative", mobile && "w-full")}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className={cn(btn, "flex items-center justify-center gap-2", mobile && "w-full")}>
        <UserRound size={20} /> {user.fullName.split(" ")[0]} <ChevronDown size={18} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className={cn("z-50 mt-2 w-56 overflow-hidden rounded-lg border border-ice-100 bg-white py-1 shadow-lg", !mobile && "absolute right-0")}>
          <div className="border-b border-ice-100 px-4 py-2 text-sm text-navy-700">
            <p className="truncate font-semibold text-navy-900">{user.fullName}</p>
            <p className="truncate">{user.email}</p>
          </div>
          {isAdmin && (
            <Link href="/admin" onClick={done} className={itemCls}>
              <LayoutDashboard size={18} /> Dashboard
            </Link>
          )}
          <Link href="/account" onClick={done} className={itemCls}>
            <UserRound size={18} /> My Account
          </Link>
          <button
            className={cn(itemCls, "text-red-600")}
            onClick={async () => {
              await logout();
              done();
              router.replace("/");
            }}
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
