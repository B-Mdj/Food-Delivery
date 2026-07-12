"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const trimmedEmail = email.trim();
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(trimmedEmail);
  const showEmailError = trimmedEmail.length > 0 && !isValidEmail;

  const canSubmit = isValidEmail && password.length > 0 && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setServerError("");
    setSubmitting(true);
    try {
      await login(trimmedEmail, password);
      toast.success("Logged in!");
      router.push("/");
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Could not log in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex h-screen w-screen bg-white text-black">
      {/* LEFT SIDE */}
      <div className="flex h-full w-full max-w-[50%] flex-col justify-center px-20">
        {/* Back to home */}
        <Link
          href="/"
          className="mb-12 flex h-8 w-8 items-center justify-center rounded-md border border-neutral-300 text-lg"
        >
          ‹
        </Link>

        <div className="max-w-sm">
          <h1 className="mb-2 text-2xl font-semibold">Log in</h1>
          <p className="mb-8 text-sm text-neutral-500">
            Log in to enjoy your favorite dishes.
          </p>

          {/* Email */}
          <Input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`mb-1 h-11 rounded-md border bg-white text-sm placeholder-neutral-400 focus-visible:ring-0 focus-visible:ring-offset-0 ${
              showEmailError ? "border-red-400" : "border-neutral-300"
            }`}
          />

          {showEmailError ? (
            <p className="mb-3 text-xs text-red-500">
              Invalid email. Use a format like example@email.com.
            </p>
          ) : (
            <div className="mb-3 h-[16px]" />
          )}

          {/* Password */}
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSubmit();
            }}
            className="mb-1 h-11 rounded-md border border-neutral-300 bg-white text-sm placeholder-neutral-400 focus-visible:ring-0 focus-visible:ring-offset-0"
          />

          {serverError ? (
            <p className="mb-3 text-xs text-red-500">{serverError}</p>
          ) : (
            <div className="mb-3 h-[16px]" />
          )}

          {/* Forgot password */}
          <div className="mb-5 text-sm">
            <Link href="/forgot-password" className="text-black underline">
              Forgot password ?
            </Link>
          </div>

          {/* Let’s Go button */}
          <button
            disabled={!canSubmit}
            onClick={handleSubmit}
            className={`h-11 w-full rounded-md text-sm font-medium transition ${
              canSubmit
                ? "bg-black text-white"
                : "cursor-default bg-neutral-200 text-neutral-400"
            }`}
          >
            {submitting ? "Logging in…" : "Let's Go"}
          </button>

          {/* Sign up link, centered */}
          <p className="mt-6 text-center text-sm text-neutral-500">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-black font-medium underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>

      {/* RIGHT SIDE IMAGE */}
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
