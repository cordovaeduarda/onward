import Link from "next/link";
import { buttonStyles, Logo } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <Logo className="mx-auto size-11" />
        <div className="mt-6 font-mono text-sm text-accent-soft">404</div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50">This page doesn&apos;t exist</h1>
        <p className="mt-2 text-sm text-zinc-500">The link may be old, or the problem may have been renamed.</p>
        <Link href="/" className={`${buttonStyles.primary} mt-7 px-4 py-2`}>
          Back to AlgoQuest
        </Link>
      </div>
    </main>
  );
}
