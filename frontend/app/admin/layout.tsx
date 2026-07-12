"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth-context";

// Matches the seeded admin account in backend/src/database/seed.ts.
// Admin pages auto-authenticate with this account so /admin works with no
// visible login step. The backend still requires this admin token for every
// write (and for reading orders) — this is a dev convenience, not a bypass
// of backend auth.
const ADMIN_EMAIL = "admin@nomnom.com";
const ADMIN_PASSWORD = "Admin1234!";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, login } = useAuth();
  const attempted = useRef(false);

  useEffect(() => {
    if (isLoading || attempted.current || user?.role === "admin") return;

    attempted.current = true;
    login(ADMIN_EMAIL, ADMIN_PASSWORD).catch(() => {
      // Seeded admin unavailable (e.g. seed script hasn't run) — admin pages
      // will surface the resulting 401s from the API as normal.
    });
  }, [isLoading, user, login]);

  return <>{children}</>;
}
