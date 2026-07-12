"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [devResetLink, setDevResetLink] = useState<string | null>(null);

  const trimmed = email.trim();
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);

  const handleSendLink = async () => {
    if (!isValidEmail || submitting) return;

    setSubmitting(true);
    try {
      const result = await forgotPassword(trimmed);
      setDevResetLink(result.resetLink ?? null);
      setStep(2);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not send reset link");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex h-screen w-screen bg-white text-black">
      {/* LEFT SIDE */}
      <div className="flex h-full w-full max-w-[50%] flex-col justify-center px-20">

        {/* Back Button */}
        {step === 2 ? (
          <button
            type="button"
            onClick={() => setStep(1)}
            className="mb-12 flex h-8 w-8 items-center justify-center rounded-md border border-neutral-300 text-lg"
          >
            ‹
          </button>
        ) : (
          <Link
            href="/"
            className="mb-12 flex h-8 w-8 items-center justify-center rounded-md border border-neutral-300 text-lg"
          >
            ‹
          </Link>
        )}

        {/* STEP 1 — Enter Email */}
        {step === 1 && (
          <div className="max-w-sm">
            <h1 className="mb-2 text-2xl font-semibold">Reset your password</h1>
            <p className="mb-8 text-sm text-neutral-500">
              Enter your email to receive a password reset link.
            </p>

            <Input
              type="email"
              placeholder="example@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSendLink();
              }}
              className={`h-11 rounded-md border bg-white text-sm placeholder-neutral-400 focus-visible:ring-0 focus-visible:ring-offset-0 ${
                trimmed && !isValidEmail
                  ? "border-red-500"
                  : "border-neutral-300"
              }`}
            />

            {/* ERROR MESSAGE */}
            {trimmed && !isValidEmail && (
              <p className="mt-2 text-xs text-red-500">
                Invalid email. Use a format like example@email.com.
              </p>
            )}

            {/* Button */}
            <button
              disabled={!isValidEmail || submitting}
              onClick={handleSendLink}
              className={`mt-6 h-11 w-full rounded-md text-sm font-medium transition ${
                isValidEmail
                  ? "bg-black text-white"
                  : "cursor-default bg-neutral-200 text-neutral-400"
              }`}
            >
              {submitting ? "Sending…" : "Send link"}
            </button>

            {/* FOOTER */}
            <div className="mt-6 text-center text-sm">
              Don’t have an account?{" "}
              <Link href="/signup" className="text-blue-600">
                Sign up
              </Link>
            </div>
          </div>
        )}

        {/* STEP 2 — Verify Email */}
        {step === 2 && (
          <div className="max-w-sm">
            <h1 className="mb-3 text-2xl font-semibold">Please verify your email</h1>

            <p className="mb-8 text-sm text-neutral-500">
              If an account exists for{" "}
              <span className="font-semibold text-black">
                {trimmed || "your-email@example.com"}
              </span>
              , we&apos;ve generated a reset link.
            </p>

            {devResetLink && (
              <div className="mb-6 rounded-md border border-dashed border-neutral-300 bg-neutral-50 p-3 text-xs text-neutral-600">
                <p className="mb-2 font-medium text-neutral-800">
                  Dev mode: no email service is configured, so here&apos;s your link directly:
                </p>
                <Link
                  href={devResetLink.replace(/^https?:\/\/[^/]+/, "")}
                  className="break-all text-blue-600 underline"
                >
                  {devResetLink}
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={handleSendLink}
              disabled={submitting}
              className="h-11 w-full rounded-md bg-black text-sm font-medium text-white"
            >
              Resend email
            </button>

            {/* Footer */}
            <div className="mt-6 text-center text-sm">
              Don’t have an account?{" "}
              <Link href="/signup" className="text-blue-600">
                Sign up
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT SIDE — IMAGE */}
      <div className="relative hidden h-full w-[50%] pt-5 pr-5 pb-5 md:flex">
        <div className="relative h-full w-full overflow-hidden rounded-[20px]">
          <Image
            src="/images/rider.jpg"
            alt="Delivery rider"
            fill
            priority
            className="object-cover"
          />
        </div>
      </div>
    </main>
  );
}
