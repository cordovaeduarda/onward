import Link from "next/link";
import { buttonStyles } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh flex-1 place-items-center px-6 text-center">
      <div>
        <p className="font-mono text-muted">404</p>
        <h1 className="mt-2 text-2xl font-semibold text-ink">This page doesn&apos;t exist</h1>
        <p className="mb-6 mt-1.5 text-muted">The link may be old, or the problem may have a new name.</p>
        <Link href="/" className={buttonStyles.primary}>
          Back to O(n)ward
        </Link>
      </div>
    </main>
  );
}
