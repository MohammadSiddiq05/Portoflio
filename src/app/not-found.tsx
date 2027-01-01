import Link from "next/link";
export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-6 text-primary">
      <div>
        <p className="eyebrow">404 / Not found</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight">
          This page is missing.
        </h1>
        <Link
          className="focus-ring mt-8 inline-flex rounded-full bg-mint px-5 py-3 text-sm font-semibold text-ink"
          href="/"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
