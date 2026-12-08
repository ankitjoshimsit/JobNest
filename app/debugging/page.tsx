import type { Metadata } from "next";
import DebuggingPractice from "./debugging-practice";

export const metadata: Metadata = {
  title: "TypeScript Debug Lab | JobNest",
  description:
    "Practice debugging common TypeScript compiler errors with interactive challenges.",
};

export default function DebuggingPage() {
  return <DebuggingPractice />;
}
