"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LockKeyhole,
  Mail,
} from "lucide-react";
import Link from "next/link";

type Step = 1 | 2 | 3 | 4;
type FormState = { status: "idle" | "loading" | "error"; message: string };

const industries = [
  "Technology",
  "Financial Services",
  "Healthcare",
  "Education",
  "Retail",
  "Manufacturing",
  "Other",
];

export default function RecruiterRegisterPage() {
  const [step, setStep] = useState<Step>(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [state, setState] = useState<FormState>({
    status: "idle",
    message: "",
  });
  const [details, setDetails] = useState({
    fullName: "",
    password: "",
    companyName: "",
    industry: "",
    employeeCount: "",
    designation: "",
    pinCode: "",
    address: "",
  });

  const updateDetails = (key: keyof typeof details, value: string) => {
    setDetails((current) => ({ ...current, [key]: value }));
  };

  async function post(path: string, body: Record<string, string>) {
    setState({ status: "loading", message: "" });
    try {
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok)
        throw new Error(result.message ?? "Something went wrong.");
      return result;
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error ? error.message : "Something went wrong.",
      });
      return null;
    }
  }

  async function sendOtp(event: React.FormEvent) {
    event.preventDefault();

    const trimmedEmail = email.trim();

    const emailRegex =
      /^[a-z0-9](?:[a-z0-9.]{0,48}[a-z0-9])?@[a-z]{1,25}\.[a-z]{1,15}$/;

    if (!emailRegex.test(trimmedEmail)) {
      setState({
        status: "error",
        message: "Follow Rule",
      });
      return;
    }

    setEmail(trimmedEmail);

    const result = await post("/api/recruiter/register/otp", {
      email: trimmedEmail,
    });

    if (result) {
      setState({
        status: "idle",
        message: "OTP sent. Check your inbox.",
      });
    }
  }

  async function verifyOtp(event: React.FormEvent) {
    event.preventDefault();
    const result = await post("/api/recruiter/register/otp/verify", {
      email,
      otp,
    });
    if (result) {
      setState({ status: "idle", message: "Email verified successfully." });
      setStep(2);
    }
  }

  async function submitRegistration(event: React.FormEvent) {
    event.preventDefault();
    const result = await post("/api/recruiter/register", {
      email,
      fullName: details.fullName,
      password: details.password,
      companyName: details.companyName,
      industry: details.industry,
      employeeCount: details.employeeCount,
      designation: details.designation,
      pinCode: details.pinCode,
      address: details.address,
    });
    if (result) setStep(4);
  }

  const inputClass =
    "mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500";

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-[32px] bg-white p-6 shadow-2xl shadow-slate-200 sm:p-10">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-lg font-black text-white">
              J
            </span>
            <span className="text-xl font-black">JobNest</span>
          </Link>
          <span className="text-sm font-semibold text-slate-500">
            Recruiter registration
          </span>
        </div>

        <div className="mt-10 grid grid-cols-3 gap-2">
          {["Verify email", "Recruiter details", "Company details"].map(
            (label, index) => {
              const number = index + 1;
              const complete = step > number;
              return (
                <div
                  key={label}
                  className={`rounded-full px-3 py-2 text-center text-xs font-bold ${complete || step === number ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"}`}
                >
                  {complete ? "✓ " : `${number}. `}
                  {label}
                </div>
              );
            },
          )}
        </div>

        {step === 1 && (
          <section className="mt-10">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
              Step 1
            </p>
            <h1 className="mt-3 text-3xl font-black text-slate-900">
              Verify your recruiter email
            </h1>
            <p className="mt-2 text-slate-500">
              We&apos;ll use this email for your recruiter account.
            </p>
            <form onSubmit={sendOtp} className="mt-8">
              <label className="text-sm font-semibold text-slate-700">
                Recruiter email
                <span className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="recruiter@company.com"
                    className="w-full outline-none"
                  />
                </span>
              </label>
              <button
                disabled={state.status === "loading"}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 font-bold text-white disabled:opacity-60"
              >
                {state.status === "loading" ? "Sending..." : "Send OTP"}{" "}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            <form
              onSubmit={verifyOtp}
              className="mt-6 border-t border-slate-100 pt-6"
            >
              <label className="text-sm font-semibold text-slate-700">
                OTP
                <span className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3">
                  <LockKeyhole className="h-4 w-4 text-slate-400" />
                  <input
                    required
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Enter 6-digit OTP"
                    className="w-full outline-none"
                  />
                </span>
              </label>
              <button
                disabled={state.status === "loading"}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3.5 font-bold text-white disabled:opacity-60"
              >
                {state.status === "loading" ? "Verifying..." : "Verify OTP"}{" "}
                <CheckCircle2 className="h-4 w-4" />
              </button>
            </form>
          </section>
        )}

        {step === 2 && (
          <section className="mt-10">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
              Step 2
            </p>
            <h1 className="mt-3 text-3xl font-black text-slate-900">
              Tell us about yourself
            </h1>
            <p className="mt-2 text-slate-500">
              Verified email: <strong>{email}</strong>
            </p>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setStep(3);
                setState({ status: "idle", message: "" });
              }}
              className="mt-8 space-y-5"
            >
              <label className="block text-sm font-semibold text-slate-700">
                Full name
              <input
  required
  minLength={2}
  pattern="^[A-Za-z][A-Za-z.]{0,18}(?: [A-Za-z][A-Za-z.]{0,18}){0,6}$"
  value={details.fullName}
  onChange={(event) => {
    const cleanedName = event.target.value
      .trim()
      .replace(/\s+/g, " ");

    updateDetails("fullName", cleanedName);
  }}
  className={inputClass}
  placeholder="Aarav Sharma"
/>
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Email
                <input
                  readOnly
                  value={email}
                  className={`${inputClass} bg-slate-50 text-slate-500`}
                />
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Password
                <input
                  required
                  minLength={8}
                  type="password"
                  value={details.password}
                  onChange={(event) =>
                    updateDetails("password", event.target.value)
                  }
                  className={inputClass}
                  placeholder="At least 8 characters"
                />
              </label>
              <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 font-bold text-white">
                Continue to company details <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </section>
        )}

        {step === 3 && (
          <section className="mt-10">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
              Step 3
            </p>
            <h1 className="mt-3 text-3xl font-black text-slate-900">
              Add your company details
            </h1>
            <p className="mt-2 text-slate-500">
              This information helps candidates understand who is hiring.
            </p>
            <form
              onSubmit={submitRegistration}
              className="mt-8 grid gap-5 sm:grid-cols-2"
            >
              <label className="block text-sm font-semibold text-slate-700">
                Company name
                <input
                  required
                  value={details.companyName}
                  onChange={(event) =>
                    updateDetails("companyName", event.target.value)
                  }
                  className={inputClass}
                />
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Industry
                <select
                  required
                  value={details.industry}
                  onChange={(event) =>
                    updateDetails("industry", event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select industry</option>
                  {industries.map((industry) => (
                    <option key={industry}>{industry}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Number of employees
                <input
                  required
                  min={1}
                  type="number"
                  value={details.employeeCount}
                  onChange={(event) =>
                    updateDetails("employeeCount", event.target.value)
                  }
                  className={inputClass}
                />
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Recruiter designation
                <input
                  required
                  value={details.designation}
                  onChange={(event) =>
                    updateDetails("designation", event.target.value)
                  }
                  className={inputClass}
                  placeholder="Talent Acquisition Lead"
                />
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Company PIN code
                <input
                  required
                  pattern="\d{6}"
                  maxLength={6}
                  value={details.pinCode}
                  onChange={(event) =>
                    updateDetails(
                      "pinCode",
                      event.target.value.replace(/\D/g, "").slice(0, 6),
                    )
                  }
                  className={inputClass}
                />
              </label>
              <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
                Company address
                <textarea
                  required
                  minLength={5}
                  value={details.address}
                  onChange={(event) =>
                    updateDetails("address", event.target.value)
                  }
                  className={`${inputClass} min-h-24`}
                />
              </label>
              <button
                disabled={state.status === "loading"}
                className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 font-bold text-white sm:col-span-2 disabled:opacity-60"
              >
                {state.status === "loading"
                  ? "Submitting..."
                  : "Submit registration"}{" "}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </section>
        )}

        {step === 4 && (
          <section className="mt-12 text-center">
            <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
            <h1 className="mt-5 text-3xl font-black text-slate-900">
              Registration complete
            </h1>
            <p className="mx-auto mt-3 max-w-md text-slate-500">
              Your recruiter account and company profile have been saved
              successfully.
            </p>
            <Link
              href="/recruiter/login"
              className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 font-bold text-white"
            >
              Sign in to recruiter portal <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        )}

        {state.message && (
          <p
            role="status"
            className={`mt-6 rounded-2xl p-4 text-sm font-medium ${state.status === "error" ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-700"}`}
          >
            {state.message}
          </p>
        )}
        {step > 1 && step < 4 && (
          <button
            type="button"
            onClick={() => setStep((step - 1) as Step)}
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        )}
      </div>
    </main>
  );
}
