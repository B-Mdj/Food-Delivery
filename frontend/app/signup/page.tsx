"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);

  // STEP 1 – name + email
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const trimmedEmail = email.trim();
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(trimmedEmail);
  const showEmailError = trimmedEmail.length > 0 && !isValidEmail;
  const canGoToStep2 = isValidEmail && name.trim().length > 0;

  // STEP 2 – password
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    passwordsMatch && hasUpper && hasNumber && hasSymbol && hasLength && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setServerError("");
    setSubmitting(true);
    try {
      await signup(name.trim(), trimmedEmail, password);
      toast.success("Account created!");
      router.push("/");
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Could not create account");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex h-screen w-screen bg-white text-black">
      {/* LEFT SIDE */}
      <div className="flex h-full w-full max-w-[50%] flex-col justify-center px-20">
        {/* Back button */}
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

        {/* STEP 1 – NAME + EMAIL */}
        {step === 1 && (
          <div className="max-w-sm">
            <h1 className="mb-2 text-2xl font-semibold">
              Create your account
            </h1>
            <p className="mb-8 text-sm text-neutral-500">
              Sign up to explore your favorite dishes.
            </p>

            <Input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mb-3 h-11 rounded-md border border-neutral-300 bg-white text-sm placeholder-neutral-400 focus-visible:ring-0 focus-visible:ring-offset-0"
            />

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
                Invalid email. Use a format like example@email.com
              </p>
            ) : (
              <div className="mb-3 h-[16px]" />
            )}

            <button
              disabled={!canGoToStep2}
              onClick={() => setStep(2)}
              className={`h-11 w-full rounded-md text-sm font-medium transition ${
                canGoToStep2
                  ? "bg-black text-white"
                  : "cursor-default bg-neutral-200 text-neutral-400"
              }`}
            >
              Let&apos;s Go
            </button>

            <p className="mt-6 text-center text-sm text-neutral-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-black font-medium underline"
              >
                Log in
              </Link>
            </p>
          </div>
        )}

        {/* STEP 2 – PASSWORD */}
        {step === 2 && (
          <div className="max-w-sm">
            <h1 className="mb-2 text-2xl font-semibold">
              Create a strong password
            </h1>
            <p className="mb-8 text-sm text-neutral-500">
              Create a strong password with letters, numbers.
            </p>

            {/* Password */}
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mb-3 h-11 rounded-md border border-neutral-300 bg-white text-sm placeholder-neutral-400 focus-visible:ring-0 focus-visible:ring-offset-0"
            />

            {/* Confirm */}
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Confirm"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={`mb-1 h-11 rounded-md border bg-white text-sm placeholder-neutral-400 focus-visible:ring-0 focus-visible:ring-offset-0 ${
                showMatchError ? "border-red-400" : "border-neutral-300"
              }`}
            />

            {/* Errors under confirm */}
            {showMatchError ? (
              <p className="mb-3 text-xs text-red-500">
                Those password didn&apos;t match, Try again
              </p>
            ) : showWeakError ? (
              <p className="mb-3 text-xs text-red-500">
                Weak password. Use 8+ characters with an uppercase letter,
                a number and a symbol.
              </p>
            ) : serverError ? (
              <p className="mb-3 text-xs text-red-500">{serverError}</p>
            ) : (
              <div className="mb-3 h-[16px]" />
            )}

            {/* Show password checkbox (black) */}
            <label className="mb-5 flex items-center gap-2 select-none text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="h-4 w-4 accent-black"
              />
              Show password
            </label>

            {/* Final Let's Go button */}
            <button
              disabled={!canSubmit}
              onClick={handleSubmit}
              className={`h-11 w-full rounded-md text-sm font-medium transition ${
                canSubmit
                  ? "bg-black text-white"
                  : "cursor-default bg-neutral-200 text-neutral-400"
              }`}
            >
              {submitting ? "Creating account…" : "Let's Go"}
            </button>

            <p className="mt-6 text-center text-sm text-neutral-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-black font-medium underline"
              >
                Log in
              </Link>
            </p>
          </div>
        )}
      </div>

      {/* RIGHT SIDE IMAGE (same for both steps) */}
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
