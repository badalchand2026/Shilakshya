"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import type { Role } from "@/types/auth";
import Button from "@/components/ui/Button";

/** Wrap protected pages. Pass `roles` to restrict (e.g. roles={["ADMIN"]}). */
export default function RequireAuth({ roles, children }: { roles?: Role[]; children: React.ReactNode }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "unauthenticated") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, router, pathname]);

  if (status !== "authenticated" || !user) {
    return <div className="py-32 text-center text-navy-700">Loading…</div>;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="py-32 text-center">
        <h1 className="text-3xl font-bold">Access denied</h1>
        <p className="my-4 text-navy-700">You do not have permission to view this page.</p>
        <Button href="/" variant="navy">Back home</Button>
      </div>
    );
  }

  return <>{children}</>;
}
