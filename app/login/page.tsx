"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import Link from "next/link";
import { login, type AuthUser } from "@/redux/slices/authSlice";

type LoginMode = "password" | "otp";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [mode, setMode] = useState<LoginMode>("password");
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const dispatch = useDispatch();

  function finishLogin(user: AuthUser) {
    const encodedEmail = encodeURIComponent(user.email);
    document.cookie = "auth=true; path=/";
    dispatch(login(user));
    const requestedPath = new URLSearchParams(window.location.search).get("next");
    const destination =
      requestedPath === "/dashboard" || requestedPath?.startsWith("/dashboard/")
        ? requestedPath
        : `/dashboard/${encodedEmail}`;
    router.push(destination);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    setIsLoading(true);
    setMessage("");
    try {
      if (mode === "password") {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: normalizedEmail, password }),
        });
        const result = (await response.json()) as { message?: string; user?: AuthUser };
        if (!response.ok) {
          throw new Error(result.message || "Unable to sign in.");
        }
        if (!result.user) {
          throw new Error("Sign-in succeeded, but user details were not returned.");
        }
        finishLogin(result.user);
      } else if (!otpSent) {
        const response = await fetch("/api/otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: normalizedEmail }),
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to send OTP.");
        }
        setOtpSent(true);
        setMessage(`Login OTP sent to ${normalizedEmail}.`);
      } else {
        const response = await fetch("/api/otp/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: normalizedEmail, otp: otp.trim() }),
        });
        const result = (await response.json()) as { message?: string; user?: AuthUser };
        if (!response.ok) {
          throw new Error(result.message || "OTP verification failed.");
        }
        if (!result.user) {
          throw new Error("Sign-in succeeded, but user details were not returned.");
        }
        finishLogin(result.user);
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to sign in. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function changeMode(nextMode: LoginMode) {
    setMode(nextMode);
    setOtpSent(false);
    setOtp("");
    setMessage("");
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-800">
      <div className="mx-auto max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-center text-3xl font-bold">Candidate sign in</h1>
        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => changeMode("password")}
            aria-pressed={mode === "password"}
            className={`rounded-lg px-3 py-2 text-sm font-semibold ${mode === "password" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
          >
            Password
          </button>
          <button
            type="button"
            onClick={() => changeMode("otp")}
            aria-pressed={mode === "otp"}
            className={`rounded-lg px-3 py-2 text-sm font-semibold ${mode === "otp" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
          >
            Login with OTP
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          <label htmlFor="email" className="block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-0 transition focus:border-blue-500"
          />

          {mode === "password" ? (
            <>
              <label htmlFor="password" className="block text-sm font-medium">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500"
              />
            </>
          ) : otpSent ? (
            <>
              <label htmlFor="otp" className="block text-sm font-medium">
                6-digit OTP
              </label>
              <input
                id="otp"
                type="text"
                required
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500"
              />
            </>
          ) : (
            <p className="text-sm text-slate-500">
              We&apos;ll email a one-time code to verify your sign-in.
            </p>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            {isLoading
              ? "Please wait..."
              : mode === "password"
                ? "Sign in"
                : otpSent
                  ? "Verify OTP and sign in"
                  : "Send login OTP"}
          </button>
        </form>

        {message ? (
          <p role="status" className="mt-5 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">
            {message}
          </p>
        ) : null}

        <div className="mt-8 space-y-3 border-t border-slate-100 pt-6 text-center text-sm">
          <p className="text-slate-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-blue-700">Create an account</Link>
          </p>
          <p className="text-slate-500">
            Hiring talent?{" "}
            <Link href="/recruiter/login" className="font-semibold text-blue-700">Recruiter login</Link>
          </p>
        </div>
      </div>
    </main>
  );
}