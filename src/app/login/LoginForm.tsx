"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonStyles, Logo } from "@/components/ui";
import { sendMagicLink, useSyncState } from "@/lib/sync/engine";

export function LoginForm() {
  const { status, email: signedInAs } = useSyncState();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const card = "card-edge relative w-full max-w-sm rounded-2xl border border-line bg-surface p-8 shadow-2xl shadow-black/40";
  const brand = (
    <div className="mb-6 flex items-center gap-3">
      <Logo />
      <div className="leading-tight">
        <div className="text-sm font-semibold text-zinc-100">AlgoQuest</div>
        <div className="text-xs text-zinc-500">Interview prep</div>
      </div>
    </div>
  );

  if (status === "disabled") {
    return (
      <div className={card}>
        {brand}
        <p className="text-sm text-zinc-400">Accounts aren&apos;t configured on this deployment. Progress is saved in this browser.</p>
        <Link href="/" className={`${buttonStyles.secondary} mt-5`}>Back to the app</Link>
      </div>
    );
  }

  if (signedInAs && status !== "signed-out") {
    return (
      <div className={card}>
        {brand}
        <p className="text-sm text-zinc-400">
          Signed in as <span className="text-zinc-100">{signedInAs}</span>. Your progress syncs automatically.
        </p>
        <Link href="/" className={`${buttonStyles.primary} mt-5`}>Continue</Link>
      </div>
    );
  }

  if (sent) {
    return (
      <div className={card}>
        {brand}
        <h1 className="text-xl font-semibold tracking-tight text-zinc-50">Check your email</h1>
        <p className="mt-2 text-sm text-zinc-400">
          We sent a sign-in link to <span className="text-zinc-100">{email}</span>. Open it on this device to finish signing in.
        </p>
        <button className={`${buttonStyles.ghost} mt-4 -ml-2`} onClick={() => setSent(false)}>
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form
      className={card}
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const err = await sendMagicLink(email.trim());
        setBusy(false);
        setError(err);
        if (!err) setSent(true);
      }}
    >
      {brand}
      <h1 className="text-xl font-semibold tracking-tight text-zinc-50">Sign in</h1>
      <p className="mt-1 text-sm text-zinc-500">Get a sign-in link by email. No password needed. Progress you made in this browser is kept.</p>
      <label className="mt-6 block text-xs font-medium text-zinc-400" htmlFor="email">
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
        className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus:border-accent focus:ring-2 focus:ring-accent/20"
      />
      {error && <p className="mt-2 text-sm text-rose-400">{error}</p>}
      <button type="submit" disabled={busy} className={`${buttonStyles.primary} mt-5 w-full justify-center py-2.5`}>
        {busy ? "Sending…" : "Email me a sign-in link"}
      </button>
      <Link href="/" className="mt-4 block text-center text-xs text-zinc-500 hover:text-zinc-300">
        Continue without an account
      </Link>
    </form>
  );
}
