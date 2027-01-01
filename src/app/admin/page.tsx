import Link from "next/link";
import { configured, session } from "@/server/auth";
import { Dashboard } from "./Dashboard";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Private workspace",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  if (!configured())
    return (
      <main className="article">
        <h1>Admin offline</h1>
        <p>Private administration has not been configured.</p>
        <Link href="/">Portfolio</Link>
      </main>
    );
  return (
    <main className="article">
      <Dashboard signed={!!(await session())} />
    </main>
  );
}
