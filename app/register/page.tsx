"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";

type RegisterState = {
  status: "idle" | "submitting" | "success" | "error";
  message: string;
};

export default function RegisterPage() {
  const [state, setState] = useState<RegisterState>({
    status: "idle",
    message: "",
  });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ status: "submitting", message: "" });

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      setState({ status: "error", message: "Passwords do not match." });
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          password,
        }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setState({
          status: "error",
          message: data.error ?? "Unable to create your account.",
        });
        return;
      }

      setState({
        status: "success",
        message: "Your account was created successfully.",
      });
      event.currentTarget.reset();
    } catch {
      setState({
        status: "error",
        message: "Network error. Please check your connection and try again.",
      });
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-lg rounded-[32px] bg-white p-6 shadow-2xl shadow-slate-200 sm:p-10">
        <a href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-lg font-black text-white">
            J
          </span>
          <span className="text-xl font-black">JobNest</span>
        </a>
        <p className="mt-10 text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
          Create account
        </p>
        <h1 className="mt-3 text-3xl font-black text-slate-900">
          Start your next chapter
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Your profile will be saved securely in JobNest.
        </p>

        {state.status === "success" && (
          <div className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 className="mb-2 h-5 w-5 text-emerald-600" />
            <p className="font-bold">{state.message}</p>
            <a
              href="/login"
              className="mt-2 inline-flex items-center gap-2 font-bold"
            >
              Continue to login <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        )}

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-semibold text-slate-700">
            Full name
            <span className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 focus-within:border-blue-500">
              <UserRound className="h-4 w-4 text-slate-400" />
              <input
                name="name"
                required
                minLength={2}
                placeholder="Aarav Sharma"
                className="w-full outline-none"
              />
            </span>
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Email address
            <span className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 focus-within:border-blue-500">
              <Mail className="h-4 w-4 text-slate-400" />
              <input
                name="email"
                required
                type="email"
                placeholder="you@example.com"
                className="w-full outline-none"
              />
            </span>
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Create password
            <span className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 focus-within:border-blue-500">
              <LockKeyhole className="h-4 w-4 text-slate-400" />
              <input
                name="password"
                required
                minLength={8}
                type="password"
                placeholder="At least 8 characters"
                className="w-full outline-none"
              />
            </span>
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Confirm password
            <span className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 focus-within:border-blue-500">
              <LockKeyhole className="h-4 w-4 text-slate-400" />
              <input
                name="confirmPassword"
                required
                minLength={8}
                type="password"
                placeholder="Repeat your password"
                className="w-full outline-none"
              />
            </span>
          </label>
          {state.status === "error" && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700"
            >
              {state.message}
            </p>
          )}
          <button
            disabled={state.status === "submitting"}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {state.status === "submitting"
              ? "Creating account..."
              : "Create Account"}{" "}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-8 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <a href="/login" className="font-bold text-blue-700">
            Sign in
          </a>
        </p>
      </div>
    </main>
  );
}
