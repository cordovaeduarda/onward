"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { buttonStyles, Wordmark } from "@/components/ui";
import { useHydrated } from "@/lib/progress/store";
import { sendMagicLink, useSyncState } from "@/lib/sync/engine";

function Frame({ title, text, children }: { title: string; text: ReactNode; children: ReactNode }) {
  return (
    <div className="w-full max-w-[380px]">
      <Link href="/" className="mb-14 block w-fit">
        <Wordmark />
      </Link>
      <h1 className="text-[28px] font-semibold leading-tight text-ink">{title}</h1>
      <p className="mb-6 mt-2 text-muted">{text}</p>
      {children}
    </div>
  );
}

export function LoginForm() {
  const { status, email: signedInAs } = useSyncState();
  const hydrated = useHydrated();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (signedInAs) {
    return (
      <Frame title="You're signed in" text={`Your progress syncs to ${signedInAs}.`}>
        <Link href="/" className={buttonStyles.primary}>
          Continue
        </Link>
      </Frame>
    );
  }

  if (sent) {
    return (
      <Frame title="Check your email" text={`We sent a link to ${email}. Open it in this browser to finish signing in.`}>
        <button className={buttonStyles.secondary} onClick={() => setSent(false)}>
          Use a different email
        </button>
      </Frame>
    );
  }

  return (
    <Frame title="Sign in to O(n)ward" text="We'll email you a link. No password to remember, and the progress in this browser is kept.">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const err = await sendMagicLink(email.trim());
          setBusy(false);
          setError(err);
          if (!err) setSent(true);
        }}
      >
        <label className="font-semibold text-ink" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mb-3.5 mt-1.5 block w-full rounded-lg border border-line bg-inset px-3 py-2.5 text-ink outline-none transition-colors focus:border-accent"
        />
        {error && (
          <p role="alert" className="mb-3 text-bad">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy || (hydrated && status === "disabled")} className={`${buttonStyles.primary} w-full py-2.5`}>
          {busy ? "Sending…" : "Email me a sign-in link"}
        </button>
      </form>
      <Link href="/" className="mx-auto mt-[18px] block w-fit text-muted transition-colors hover:text-ink">
        Continue without an account
      </Link>
    </Frame>
  );
}
