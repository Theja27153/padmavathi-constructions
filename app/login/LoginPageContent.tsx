"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";

export default function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const reason = searchParams.get("reason");

  const signIn = async (payload: { email?: string; password?: string; demo?: boolean }) => {
    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        router.push("/portal/dashboard");
        router.refresh();
      } else {
        const result = await response.json();
        setError(result.message ?? "Unable to sign in.");
        setShowToast(true);
      }
    } catch {
      setError("Unable to sign in. Please try again.");
      setShowToast(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void signIn({ email, password });
  };

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* LEFT SIDE PANEL */}
      <div className="relative hidden flex-col justify-between bg-[var(--color-burgundy)] p-10 text-white md:flex">
        <div>
          <Image src="/logo.png" width={64} height={64} alt="Padmavathi logo" />
          <p className="mt-6 text-3xl font-semibold leading-snug">
            “Building, managing, and scaling multi-sector businesses with trust and technology.”
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-semibold text-white/80">Padmavathi Constructions</p>
          <p className="text-white/60">Karimnagar · Telangana · India</p>
        </div>
      </div>

      {/* RIGHT SIDE LOGIN FORM */}
      <div className="flex flex-col justify-center bg-white px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex flex-col items-center text-center">
            <Image
              src="/logo.png"
              width={56}
              height={56}
              alt="Padmavathi logo"
              className="md:hidden"
            />

            <p className="mt-4 text-sm uppercase tracking-[0.35em] text-slate-500">
              Worker portal
            </p>

            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Sign in</h1>

            <p className="text-sm text-slate-500">
              Explore sample invoices and your editable demo profile.
            </p>

            {reason === "unauthorized" && (
              <p className="mt-3 text-xs text-[var(--color-burgundy)]">
                Please log in to reach the portal.
              </p>
            )}
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-700">Start a private, temporary demo with sample records. No personal details are needed.</p>
            <Button type="button" className="w-full justify-center" disabled={isSubmitting} onClick={() => void signIn({ demo: true })}>
              Try the demo
            </Button>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="text-sm font-semibold text-slate-800"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[var(--color-burgundy)]"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <label
                  htmlFor="password"
                  className="font-semibold text-slate-800"
                >
                  Password
                </label>

              </div>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[var(--color-burgundy)]"
                required
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-[var(--color-burgundy)]">{error}</p>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full justify-center"
              isLoading={isSubmitting}
            >
              Sign in
            </Button>

            <p className="text-center text-xs text-slate-500">
              Use only the example credentials listed in the project README.
            </p>
          </form>

          <div className="text-center text-xs text-slate-500">
            <Link href="/" className="text-[var(--color-burgundy)]">
              Back to corporate site
            </Link>
          </div>
        </div>
      </div>
      {showToast && (
        <Toast
          message={error}
          type="error"
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
