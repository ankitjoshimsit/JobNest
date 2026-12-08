"use client";
import { useDispatch } from "react-redux";
import { login } from "@/redux/slices/authRecruiter";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, KeyRound, LockKeyhole, Mail } from "lucide-react";

type ApiResult = { message?: string };
type LoginMode = "password" | "otp";

export default function RecruiterLoginPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [mode, setMode] = useState<LoginMode>("password");
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      if (mode === "password") {
        const response = await fetch("/api/recruiter/login/password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const result = (await response.json()) as ApiResult;
        if (!response.ok) {
          setError(result.message ?? "Unable to sign in.");
          return;
        }
        router.push(`/recruiter/login/${encodeURIComponent(email.trim())}`);
        router.refresh();
      } else if (!otpSent) {
        const response = await fetch("/api/recruiter/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const result = (await response.json()) as ApiResult;
        if (!response.ok) {
          setError(result.message ?? "Unable to send login OTP.");
          return;
        }
        setOtpSent(true);
        setMessage(`Login OTP sent to ${email.trim().toLowerCase()}.`);
      } else {
        const response = await fetch("/api/recruiter/login/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp }),
        });
        const result = (await response.json()) as ApiResult;
        if (!response.ok) {
          setError(result.message ?? "Unable to verify login OTP.");
          return;
        }
        document.cookie = "auth=true; path=/";
        dispatch(login(email.trim()));
        router.push(`/recruiter/login/${encodeURIComponent(email.trim())}`);
        router.refresh();
      }
    } catch {
      setError("A network error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function changeMode(nextMode: LoginMode) {
    setMode(nextMode);
    setOtpSent(false);
    setOtp("");
    setError("");
    setMessage("");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-md rounded-[32px] bg-white p-6 shadow-2xl shadow-slate-200 sm:p-10">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-lg font-black text-white">J</span>
          <span className="text-xl font-black text-slate-900">JobNest</span>
        </Link>
        <p className="mt-10 text-sm font-semibold uppercase tracking-[0.2em] text-violet-700">Recruiter portal</p>
        <h1 className="mt-3 text-3xl font-black text-slate-900">Recruiter sign in</h1>
        <p className="mt-2 text-sm text-slate-500">Sign in with your password or request a one-time code.</p>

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

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block text-sm font-semibold text-slate-700">
            Recruiter email
            <span className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 focus-within:border-blue-500">
              <Mail className="h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                className="w-full outline-none"
              />
            </span>
          </label>
          {mode === "password" ? (
            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Password
                <span className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 focus-within:border-blue-500">
                  <LockKeyhole className="h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="w-full outline-none"
                  />
                </span>
              </label>
              <Link
                href="/recruiter/forgot-password"
                className="mt-2 block text-right text-sm font-semibold text-blue-700 hover:text-blue-800"
              >
                Forgot password?
              </Link>
            </div>
          ) : otpSent ? (
            <label className="block text-sm font-semibold text-slate-700">
              6-digit OTP
              <span className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 focus-within:border-blue-500">
                <KeyRound className="h-4 w-4 text-slate-400" />
                <input
                  required
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter OTP"
                  className="w-full outline-none"
                />
              </span>
            </label>
          ) : (
            <p className="text-sm text-slate-500">
              We&apos;ll email a one-time code to verify your sign-in.
            </p>
          )}
          <button disabled={isLoading} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
            {isLoading
              ? "Please wait..."
              : mode === "password"
                ? "Sign in"
                : otpSent
                  ? "Verify OTP and sign in"
                  : "Send login OTP"} <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
        {message && <p role="status" className="mt-5 rounded-xl bg-blue-50 p-3 text-sm font-medium text-blue-700">{message}</p>}

        <p className="mt-8 text-center text-sm text-slate-500">
          New recruiter? <Link href="/recruiter/register" className="font-bold text-blue-700">Create an account</Link>
        </p>
        <Link href="/login" className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500">
          <BriefcaseBusiness className="h-4 w-4" /> Candidate login
        </Link>
      </section>
    </main>
  );
}
