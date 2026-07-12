"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";

function CreateNewPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resetPassword } = useAuth();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const hasLength = password.length >= 8;
  const passwordsMatch = confirm.length > 0 && password === confirm;
  const showMatchError = confirm.length > 0 && !passwordsMatch;
  const showWeakError =
    !showMatchError &&
    password.length > 0 &&
    (!hasUpper || !hasNumber || !hasSymbol || !hasLength);

  const canSubmit =
    !!token && passwordsMatch && hasUpper && hasNumber && hasSymbol && hasLength && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setServerError("");
    setSubmitting(true);
    try {
      await resetPassword(token, password);
      toast.success("Password updated! You can now log in.");
      router.push("/login");
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Could not reset password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex h-screen w-screen bg-white text-black">
      <div className="flex h-full w-full max-w-[50%] flex-col justify-center px-20">
        <Link
          href="/"
          className="mb-12 flex h-8 w-8 items-center justify-center rounded-md border border-neutral-300 text-lg"
        >
          ‹
        </Link>

        <div className="max-w-sm">
          <h1 className="mb-2 text-2xl font-semibold">Create new password</h1>
          <p className="mb-8 text-sm text-neutral-500">
            Your new password must be different from previous passwords.
          </p>

          {!token && (
            <p className="mb-4 text-xs text-red-500">
              This link is missing a reset token. Please request a new one.
            </p>
          )}

          <Input
            type="password"
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-3 h-11 rounded-md border border-neutral-300 bg-white text-sm placeholder-neutral-400 focus-visible:ring-0 focus-visible:ring-offset-0"
          />

          <Input
            type="password"
            placeholder="Confirm new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={`mb-1 h-11 rounded-md border bg-white text-sm placeholder-neutral-400 focus-visible:ring-0 focus-visible:ring-offset-0 ${
              showMatchError ? "border-red-400" : "border-neutral-300"
            }`}
          />

          {showMatchError ? (
            <p className="mb-3 text-xs text-red-500">Those passwords didn&apos;t match. Try again.</p>
          ) : showWeakError ? (
            <p className="mb-3 text-xs text-red-500">
              Weak password. Use 8+ characters with an uppercase letter, a number and a symbol.
            </p>
          ) : serverError ? (
            <p className="mb-3 text-xs text-red-500">{serverError}</p>
          ) : (
            <div className="mb-3 h-[16px]" />
          )}

          <button
            disabled={!canSubmit}
            onClick={handleSubmit}
            className={`h-11 w-full rounded-md text-sm font-medium transition ${
              canSubmit ? "bg-black text-white" : "cursor-default bg-neutral-200 text-neutral-400"
            }`}
          >
            {submitting ? "Updating…" : "Reset password"}
          </button>

          <p className="mt-6 text-center text-sm text-neutral-500">
            Remembered your password?{" "}
            <Link href="/login" className="text-black font-medium underline">
              Log in
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden h-full w-[50%] pt-5 pr-5 pb-5 md:flex">
        <div className="relative h-full w-full overflow-hidden rounded-[20px]">
          <Image src="/images/rider.jpg" alt="Delivery rider" fill priority className="object-cover" />
        </div>
      </div>
    </main>
  );
}

export default function CreateNewPasswordPage() {
  return (
    <Suspense fallback={null}>
      <CreateNewPasswordForm />
    </Suspense>
  );
}
