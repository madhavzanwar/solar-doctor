"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ApiError, login } from "@/lib/api";
import { safeNextPath } from "@/lib/auth-guard";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/password";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function executeLogin(userEmail: string, userPass: string) {
    setPending(true);
    setMessage(null);
    setError(null);

    try {
      await login(userEmail, userPass);
      setMessage("Login successful! Redirecting…");
      const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
      setTimeout(() => {
        window.location.href = next;
      }, 500);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "Invalid email or password."
          : err instanceof Error
            ? err.message
            : "Login failed. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await executeLogin(email, password);
  }

  async function onDemoLogin(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
    await executeLogin(demoEmail, demoPass);
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9a6118]">
          Operations Access
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-[#14202f]">
          Sign in to Solar Doctor
        </h1>
        <p className="mt-1.5 text-sm text-[#546857]">
          Monitor fleet yield, run Vision AI inspections, and verify repairs.
        </p>
      </div>

      {/* Demo Credentials Quick-Access */}
      <div className="rounded-lg border border-[#d6ded6] bg-[#f7f9f7] p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#546857]">
            Instant Demo Sign-In
          </span>
          <span className="rounded-full bg-[#e8efe8] px-2 py-0.5 text-[11px] font-semibold text-[#1a3a2a]">
            1-Click Access
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => onDemoLogin("admin@solardoctor.local", "adminpassword123")}
            className="group flex items-start gap-2.5 rounded-md border border-[#d6ded6] bg-white p-2.5 text-left transition hover:border-[#1a3a2a] hover:shadow-xs cursor-pointer disabled:opacity-50"
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded bg-[#1a3a2a]/10 text-[#1a3a2a]">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M9.661 2.237a.531.531 0 01.678 0 11.947 11.947 0 007.078 2.749.5.5 0 01.479.425c.069.52.104 1.05.104 1.59 0 5.162-3.26 9.563-7.834 11.256a.48.48 0 01-.332 0C5.26 16.564 2 12.163 2 7c0-.538.035-1.069.104-1.589a.5.5 0 01.48-.425 11.947 11.947 0 007.077-2.75z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-bold text-[#14202f] group-hover:text-[#1a3a2a]">
                Admin
              </span>
              <span className="block truncate text-[11px] text-[#546857]">
                admin@solardoctor.local
              </span>
            </span>
          </button>

          <button
            type="button"
            disabled={pending}
            onClick={() => onDemoLogin("demo@solardoctor.local", "demopassword123")}
            className="group flex items-start gap-2.5 rounded-md border border-[#d6ded6] bg-white p-2.5 text-left transition hover:border-[#1a3a2a] hover:shadow-xs cursor-pointer disabled:opacity-50"
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded bg-[#9a6118]/10 text-[#9a6118]">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path d="M11.983 1.907a.75.75 0 00-1.292-.657l-8.5 9.5A.75.75 0 002.75 12h6.572l-1.305 6.093a.75.75 0 001.292.657l8.5-9.5A.75.75 0 0017.25 8h-6.572l1.305-6.093z" />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-bold text-[#14202f] group-hover:text-[#1a3a2a]">
                Operator
              </span>
              <span className="block truncate text-[11px] text-[#546857]">
                demo@solardoctor.local
              </span>
            </span>
          </button>
        </div>
      </div>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#e1e7e1]" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6a7a6c]">
          Or enter credentials
        </span>
        <div className="h-px flex-1 bg-[#e1e7e1]" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#334136]">
            Email
          </span>
          <input
            className="input-field rounded-md border-[#cfd8cf] bg-[#fbfcfb] focus:border-[#1a3a2a] focus:bg-white transition"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="operator@solardoctor.local"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#334136]">
            Password
          </span>
          <div className="relative">
            <input
              className="input-field rounded-md border-[#cfd8cf] bg-[#fbfcfb] pr-16 focus:border-[#1a3a2a] focus:bg-white transition"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              placeholder="Enter password"
              required
              minLength={PASSWORD_MIN}
              maxLength={PASSWORD_MAX}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-xs font-semibold text-[#546857] hover:text-[#14202f] cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </label>

        {error ? (
          <p
            role="alert"
            className="rounded-md border border-[#f5c2c2] bg-[#fef2f2] px-3 py-2 text-sm font-medium text-[#9b2c2c]"
          >
            {error}
          </p>
        ) : null}

        {message ? (
          <p
            role="status"
            className="rounded-md border border-[#b7dfc5] bg-[#f0fdf4] px-3 py-2 text-sm font-medium text-[#1a3a2a]"
          >
            {message}
          </p>
        ) : null}

        <button
          type="submit"
          className="btn-primary w-full rounded-md py-2.5 font-semibold tracking-tight transition cursor-pointer"
          disabled={pending}
        >
          {pending ? "Signing in…" : "Sign in to Console"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-[#546857]">
        New to Solar Doctor?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#1a3a2a] underline-offset-2 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
