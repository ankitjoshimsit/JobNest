"use client";

import {
  ArrowLeft,
  ArrowRight,
  Braces,
  Bug,
  Check,
  ChevronDown,
  CircleHelp,
  CircleX,
  Clock3,
  Code2,
  Flame,
  Lightbulb,
  Play,
  RotateCcw,
  Terminal,
  Trophy,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type TypeCheck = {
  name: string;
  input: string;
  expected: string;
  diagnostic: string | null;
};

type Challenge = {
  title: string;
  category: string;
  difficulty: "Warm-up" | "Easy" | "Medium";
  time: string;
  description: string;
  task: string;
  code: string;
  checks: TypeCheck[];
  choices: string[];
  answer: number;
  hint: string;
  explanation: string;
};

const challenges: Challenge[] = [
  {
    title: "Narrow the union",
    category: "Narrowing",
    difficulty: "Warm-up",
    time: "4 min",
    description:
      "This formatter accepts both strings and numbers, but TypeScript won't let the implementation call a number-only method on the union.",
    task: "How should the implementation narrow the union before formatting?",
    code: [
      "type Identifier = string | number;",
      "",
      "function formatIdentifier(value: Identifier): string {",
      "  return value.toFixed(2);",
      "}",
    ].join("\n"),
    checks: [
      {
        name: "Line 4 · union member access",
        input: "value.toFixed(2)",
        expected: "Narrow to number before calling a number-only method",
        diagnostic:
          "TS2339: Property 'toFixed' does not exist on type 'string'.",
      },
    ],
    choices: [
      "Cast value to number so TypeScript stops checking the string case.",
      'Check typeof value === "number", then format each type in its own branch.',
      "Change the parameter type to any so both methods are allowed.",
      "Use value.toString() and keep the declared return type unchanged.",
    ],
    answer: 1,
    hint: "A union only lets you use members shared by every type until you narrow it.",
    explanation:
      'A typeof check narrows value to number inside one branch and string in the other. This makes each type-specific operation safe without a cast or weakening the type to any.',
  },
  {
    title: "The generic key error",
    category: "Generics",
    difficulty: "Medium",
    time: "5 min",
    description:
      "The helper should return the exact type of the selected property. TypeScript rejects indexing the object with an arbitrary string.",
    task: "Which signature safely ties the key to the object's properties?",
    code: [
      "function getProperty<T>(object: T, key: string) {",
      "  return object[key];",
      "}",
    ].join("\n"),
    checks: [
      {
        name: "Line 2 · generic index",
        input: "object[key]",
        expected: "The key is constrained to keyof T",
        diagnostic:
          "TS2536: Type 'string' cannot be used to index type 'T'.",
      },
    ],
    choices: [
      "Use key: keyof T and return object[key] as unknown.",
      "Add a second generic K extends keyof T and return T[K].",
      "Use object[key as keyof T] and keep key typed as string.",
      "Change T to Record<string, unknown> so every string is a valid key.",
    ],
    answer: 1,
    hint: "The key's type needs to determine the return type, not just whether indexing is allowed.",
    explanation:
      "Use K extends keyof T to constrain the key to properties that actually exist on T. Returning T[K] preserves the relationship between the chosen key and its value type.",
  },
  {
    title: "The missing Promise",
    category: "Async",
    difficulty: "Easy",
    time: "4 min",
    description:
      "This function fetches a user asynchronously, but its annotation promises an immediate User value.",
    task: "What return type should an asynchronous user loader declare?",
    code: [
      "type User = { id: number; name: string };",
      "",
      "function loadUser(id: number): User {",
      "  return fetch(`/api/users/${id}`)",
      "    .then((response) => response.json());",
      "}",
    ].join("\n"),
    checks: [
      {
        name: "Line 4 · function return",
        input: "return fetch(...).then(...)",
        expected: "The declared return type matches the Promise returned by fetch",
        diagnostic:
          "TS2739: Type 'Promise<any>' is missing the following properties from type 'User': id, name.",
      },
    ],
    choices: [
      "Change the return annotation to Promise<User>.",
      "Add async but keep the return annotation as User.",
      "Change the return type to void because fetch has no immediate value.",
      "Remove the return annotation so TypeScript infers User.",
    ],
    answer: 0,
    hint: "A .then() chain returns a Promise, not the resolved value itself.",
    explanation:
      "The .then() call returns a Promise, so the function's return annotation must describe that asynchronous result: Promise<User>. The async keyword would also wrap the returned value in a Promise.",
  },
  {
    title: "Narrow the error variant",
    category: "Unions",
    difficulty: "Medium",
    time: "4 min",
    description:
      "The success branch narrows correctly, but the error branch reads a property that isn't part of the failure variant.",
    task: "Which property should the failure branch return?",
    code: [
      "type Result =",
      '  | { ok: true; data: string }',
      '  | { ok: false; error: string };',
      "",
      "function getMessage(result: Result): string {",
      "  if (result.ok) return result.data;",
      "  return result.message;",
      "}",
    ].join("\n"),
    checks: [
      {
        name: "Line 7 · failure variant",
        input: "result.message",
        expected: "Read a property declared by the { ok: false } variant",
        diagnostic:
          "TS2339: Property 'message' does not exist on type '{ ok: false; error: string; }'.",
      },
    ],
    choices: [
      "Return result.data because both variants need the same property.",
      "Return result.error because the false branch narrows to the failure variant.",
      "Use result.message! to tell TypeScript to ignore the missing property.",
      "Remove the ok check so result stays typed as the full union.",
    ],
    answer: 1,
    hint: "The literal boolean discriminant tells TypeScript which object shape is available in each branch.",
    explanation:
      "Checking result.ok narrows the false branch to { ok: false; error: string }. That variant has an error property, not message, so returning result.error satisfies the declared string return type.",
  },
];

const categories = ["All", "Narrowing", "Generics", "Async", "Unions"];

export default function DebuggingPractice() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [hasRun, setHasRun] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState<number[]>([]);

  const challenge = challenges[activeIndex];
  const visibleChallenges = challenges
    .map((item, index) => ({ ...item, index }))
    .filter(
      (item) => activeCategory === "All" || item.category === activeCategory,
    );
  const isCorrect = selectedAnswer === challenge.answer;
  const diagnosticCount = challenge.checks.filter(
    (check) => check.diagnostic,
  ).length;

  function selectChallenge(index: number) {
    setActiveIndex(index);
    setHasRun(false);
    setSelectedAnswer(null);
    setIsChecked(false);
    setShowHint(false);
  }

  function checkAnswer() {
    setIsChecked(true);
    if (selectedAnswer === challenge.answer && !solved.includes(activeIndex)) {
      setSolved((current) => [...current, activeIndex]);
    }
  }

  function goToNextChallenge() {
    selectChallenge((activeIndex + 1) % challenges.length);
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="Back to JobNest home"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm shadow-violet-200">
              <Braces className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight">DevPractice</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                by JobNest
              </p>
            </div>
            <span className="ml-2 hidden h-7 w-px bg-slate-200 sm:block" />
            <span className="hidden text-sm font-medium text-slate-500 sm:block">
              TypeScript Debug Lab
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-sm font-bold text-orange-700 sm:flex">
              <Flame className="h-4 w-4 fill-orange-400 text-orange-500" />
              3 day streak
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
              JD
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
              <Zap className="h-3.5 w-3.5" />
              SMALL INPUTS. BIG SURPRISES.
            </div>
            <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Find the bug hiding
              <span className="text-violet-600"> in the types.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              Read the snippet, inspect the compiler diagnostics, and sharpen
              your TypeScript debugging instincts one bug at a time.
            </p>
          </div>

          <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white px-2 py-3 shadow-sm sm:min-w-[330px]">
            <div className="px-3 text-center">
              <p className="text-xl font-black text-slate-900">
                {solved.length * 100}
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                XP earned
              </p>
            </div>
            <div className="px-3 text-center">
              <p className="text-xl font-black text-slate-900">
                {solved.length}
                <span className="text-slate-300">/{challenges.length}</span>
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Solved
              </p>
            </div>
            <div className="px-3 text-center">
              <p className="text-xl font-black text-slate-900">
                {Math.round((solved.length / challenges.length) * 100)}%
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Complete
              </p>
            </div>
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_270px]">
          <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold">Challenge queue</h2>
                <p className="mt-1 text-xs text-slate-400">
                  {challenges.length} bite-sized bugs
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCategory("All")}
                aria-label="Reset category filter"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5">
              <label
                htmlFor="category-filter"
                className="mb-2 block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400"
              >
                Filter by topic
              </label>
              <div className="relative">
                <select
                  id="category-filter"
                  value={activeCategory}
                  onChange={(event) => {
                    const category = event.target.value;
                    setActiveCategory(category);
                    const firstMatch = challenges.findIndex(
                      (item) => category === "All" || item.category === category,
                    );
                    if (firstMatch >= 0) selectChallenge(firstMatch);
                  }}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-9 text-sm font-semibold text-slate-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category === "All" ? "All topics" : category}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <nav aria-label="Challenges" className="mt-4 space-y-1.5">
              {visibleChallenges.map((item) => {
                const isActive = item.index === activeIndex;
                const isSolved = solved.includes(item.index);
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => selectChallenge(item.index)}
                    aria-current={isActive ? "step" : undefined}
                    className={`group flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition ${
                      isActive
                        ? "bg-violet-50 ring-1 ring-violet-100"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        isSolved
                          ? "bg-emerald-100 text-emerald-700"
                          : isActive
                            ? "bg-violet-600 text-white"
                            : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {isSolved ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Bug className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-xs font-bold leading-5 ${
                          isActive ? "text-violet-900" : "text-slate-700"
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="mt-1 flex items-center gap-2 text-[10px] font-medium text-slate-400">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.difficulty}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <section aria-labelledby="challenge-title" className="min-w-0 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-700">
                      {challenge.category}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                      {challenge.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                      <Clock3 className="h-3.5 w-3.5" />
                      {challenge.time}
                    </span>
                  </div>
                  <h2
                    id="challenge-title"
                    className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
                  >
                    {challenge.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {challenge.description}
                  </p>
                </div>
                <div className="hidden h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 sm:flex">
                  <CircleHelp className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-5 overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-violet-300" />
                    <span className="text-xs font-semibold text-slate-200">
                      buggy-function.ts
                    </span>
                  </div>
                  <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] font-semibold text-slate-400">
                    TypeScript
                  </span>
                </div>
                <div className="overflow-x-auto px-4 py-4">
                  <pre className="font-mono text-[12px] leading-7 sm:text-[13px]">
                    <code>
                      {challenge.code.split("\n").map((line, index) => (
                        <span key={`${activeIndex}-${index}`} className="flex min-w-max">
                          <span className="mr-5 inline-block w-4 select-none text-right text-slate-600">
                            {index + 1}
                          </span>
                          <span className="text-slate-200">{line}</span>
                        </span>
                      ))}
                    </code>
                  </pre>
                </div>
              </div>

              <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <p className="text-xs text-slate-400">
                  Inspect the snippet, then reveal the TypeScript diagnostics.
                </p>
                <button
                  type="button"
                  onClick={() => setHasRun(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:ring-offset-2"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {hasRun ? "Reveal diagnostics again" : "Reveal diagnostics"}
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-slate-500" />
                  <h3 className="text-sm font-extrabold">Compiler diagnostics</h3>
                </div>
                {hasRun ? (
                  <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700">
                    {diagnosticCount} error{diagnosticCount === 1 ? "" : "s"}
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Awaiting run
                  </span>
                )}
              </div>
              {!hasRun ? (
                <div className="flex flex-col items-center px-5 py-9 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <Play className="h-4 w-4" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-slate-700">
                    Compiler output is waiting
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Reveal the sample compiler diagnostic for this challenge.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {challenge.checks.map((check) => (
                    <div key={check.name} className="px-5 py-4 sm:px-6">
                      <div className="flex items-start gap-3">
                        {check.diagnostic ? (
                          <CircleX className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                        ) : (
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-700">
                              {check.name}
                            </p>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider ${
                                check.diagnostic ? "text-rose-600" : "text-emerald-600"
                              }`}
                            >
                              {check.diagnostic ? "Type error" : "Type-safe"}
                            </span>
                          </div>
                          <code className="mt-2 block break-all rounded-lg bg-slate-50 px-2.5 py-2 font-mono text-[10px] leading-5 text-slate-500">
                            {check.input}
                          </code>
                          {check.diagnostic && (
                            <div className="mt-2 grid gap-1 text-[10px] sm:grid-cols-2">
                              <p className="text-slate-500">
                                Expected:{" "}
                                <code className="font-mono font-semibold text-emerald-700">
                                  {check.expected}
                                </code>
                              </p>
                              <p className="text-slate-500">
                                TypeScript:{" "}
                                <code className="font-mono font-semibold text-rose-700">
                                  {check.diagnostic}
                                </code>
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <CircleHelp className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold">Make your diagnosis</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {challenge.task}
                  </p>
                </div>
              </div>

              <fieldset className="mt-5 space-y-2.5" disabled={!hasRun}>
                <legend className="sr-only">{challenge.task}</legend>
                {challenge.choices.map((choice, index) => {
                  const isSelected = selectedAnswer === index;
                  const isRightAnswer = index === challenge.answer;
                  const showCorrect = isChecked && isRightAnswer;
                  const showIncorrect = isChecked && isSelected && !isCorrect;
                  return (
                    <label
                      key={choice}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition sm:px-4 ${
                        !hasRun
                          ? "cursor-not-allowed border-slate-100 bg-slate-50 opacity-60"
                          : showCorrect
                            ? "border-emerald-200 bg-emerald-50"
                            : showIncorrect
                              ? "border-rose-200 bg-rose-50"
                              : isSelected
                                ? "border-violet-300 bg-violet-50 ring-2 ring-violet-100"
                                : "border-slate-200 hover:border-violet-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`answer-${activeIndex}`}
                        value={index}
                        checked={isSelected}
                        onChange={() => {
                          setSelectedAnswer(index);
                          setIsChecked(false);
                        }}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-violet-600"
                      />
                      <span className="flex-1 text-xs leading-5 text-slate-700">
                        {choice}
                      </span>
                      {showCorrect && (
                        <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      {showIncorrect && (
                        <CircleX className="h-4 w-4 shrink-0 text-rose-600" />
                      )}
                    </label>
                  );
                })}
              </fieldset>

              {!hasRun && (
                <p className="mt-3 text-[11px] font-medium text-slate-400">
                  Reveal the diagnostic to unlock your diagnosis choices.
                </p>
              )}

              {isChecked && (
                <div
                  role="status"
                  className={`mt-4 rounded-xl border p-4 ${
                    isCorrect
                      ? "border-emerald-200 bg-emerald-50"
                      : "border-rose-200 bg-rose-50"
                  }`}
                >
                  <p
                    className={`text-sm font-extrabold ${
                      isCorrect ? "text-emerald-800" : "text-rose-800"
                    }`}
                  >
                    {isCorrect
                      ? "Good catch — you found the TypeScript issue."
                      : "Not quite. Follow the compiler diagnostic back to the code."}
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600">
                    {isCorrect
                      ? challenge.explanation
                      : "Check which type is available at the reported expression, then try another diagnosis."}
                  </p>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => setShowHint((current) => !current)}
                  className="inline-flex items-center justify-center gap-2 self-start text-xs font-bold text-amber-700 transition hover:text-amber-800"
                >
                  <Lightbulb className="h-4 w-4" />
                  {showHint ? "Hide hint" : "Need a hint?"}
                </button>
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAnswer(null);
                      setIsChecked(false);
                    }}
                    disabled={selectedAnswer === null}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Clear
                  </button>
                  {isChecked && isCorrect ? (
                    <button
                      type="button"
                      onClick={goToNextChallenge}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
                    >
                      Next challenge
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={checkAnswer}
                      disabled={!hasRun || selectedAnswer === null}
                      className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Check diagnosis
                    </button>
                  )}
                </div>
              </div>

              {showHint && (
                <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
                  <span className="font-bold">Hint: </span>
                  {challenge.hint}
                </p>
              )}
            </div>
          </section>

          <aside className="space-y-5 lg:col-span-2 xl:col-span-1">
            <div className="rounded-2xl bg-gradient-to-br from-violet-700 to-indigo-800 p-5 text-white shadow-lg shadow-violet-200/60">
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <Trophy className="h-4 w-4" />
                </div>
                <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-100">
                  Your progress
                </span>
              </div>
              <h3 className="mt-5 text-lg font-extrabold">TypeScript streak</h3>
              <p className="mt-1 text-xs leading-5 text-violet-100">
                Every compiler error you solve makes your type instincts sharper.
              </p>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-emerald-300 transition-all duration-500"
                  style={{
                    width: `${(solved.length / challenges.length) * 100}%`,
                  }}
                />
              </div>
              <div className="mt-2 flex justify-between text-[10px] font-semibold text-violet-100">
                <span>{solved.length} solved</span>
                <span>{challenges.length - solved.length} to go</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                <h3 className="text-sm font-extrabold">Debugging tip</h3>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                Read the whole type at the error site. Narrow unions, preserve
                generic relationships, and model async results as promises.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {["narrow", "keyof", "Promise<T>", "discriminant"].map((tip) => (
                  <span
                    key={tip}
                    className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[9px] font-semibold text-slate-500"
                  >
                    {tip}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-violet-500" />
                <h3 className="text-sm font-extrabold">How to play</h3>
              </div>
              <ol className="mt-4 space-y-3">
                {[
                  "Read the buggy function.",
                  "Check types to reveal the compiler diagnostic.",
                  "Choose the root cause and check your diagnosis.",
                ].map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 text-xs leading-5 text-slate-500"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>

        <footer className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row">
          <p>One compiler error at a time. You’ve got this.</p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-slate-500 transition hover:text-violet-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to JobNest
          </Link>
        </footer>
      </div>
    </main>
  );
}
