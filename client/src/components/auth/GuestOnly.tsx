"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { postLoginPath } from "@/lib/auth-redirect";

/** Redirects already-signed-in visitors away from login / register. */
export default function GuestOnly({ children }: { children: React.ReactNode }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next");

  useEffect(() => {
    if (status === "authenticated" && user) router.replace(postLoginPath(user.role, next));
  }, [status, user, next, router]);

  if (status === "loading" || status === "authenticated") {
    return <div className="text-navy-700">Loading…</div>;
  }
  return <>{children}</>;
}
