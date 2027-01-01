"use client";
import Link from "next/link";
export default function Failure({ reset }: { reset: () => void }) {
  return (
    <main className="article">
      <h1>Page unavailable</h1>
      <button className="btn" onClick={reset}>
        Try again
      </button>
      <Link href="/">Return home</Link>
    </main>
  );
}
