"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { setTheme, useThemeChoice, type ThemeChoice } from "@/lib/prefs";
import { resetProgress, setProgress, useHydrated, useProgress } from "@/lib/progress/store";
import { signOut, useSyncState } from "@/lib/sync/engine";
import { SYNC_LABEL } from "./AccountLink";
import { buttonStyles, Card, Page, PageTitle } from "./ui";

const THEMES: { id: ThemeChoice; label: string }[] = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "system", label: "Match computer" },
];

export function Settings() {
  const hydrated = useHydrated();
  const { settings } = useProgress();
  const theme = useThemeChoice();
  const { status, email } = useSyncState();
  if (!hydrated) return <Page>{null}</Page>;

  return (
    <Page>
      <PageTitle title="Settings" />
      <Card className="max-w-[720px] divide-y divide-soft">
        <Row title="Unlock everything" text="Skip the progression and open every problem. XP and reviews still work.">
          <Switch
            label="Unlock everything"
            checked={settings.unlockAll}
            onChange={(unlockAll) => setProgress((p) => ({ ...p, settings: { ...p.settings, unlockAll } }))}
          />
        </Row>
        <Row title="Theme" text="Dark, light, or match your computer.">
          <div role="group" aria-label="Theme" className="flex rounded-lg border border-line p-[3px]">
            {THEMES.map((t) => (
              <button
                key={t.id}
                aria-pressed={theme === t.id}
                onClick={() => setTheme(t.id)}
                className={`rounded-[5px] px-3 py-1 text-[13px] transition-colors ${theme === t.id ? "bg-selected font-semibold text-ink" : "hover:bg-hover"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </Row>
        {status !== "disabled" && (
          <Row title="Account" text={email ? `${email}. ${SYNC_LABEL[status]}.` : "Your progress is saved in this browser. Sign in to use it on other devices."}>
            {email ? (
              <button className={buttonStyles.secondary} onClick={() => void signOut()}>
                Sign out
              </button>
            ) : (
              <Link href="/login" className={buttonStyles.secondary}>
                Sign in
              </Link>
            )}
          </Row>
        )}
        <ResetRow />
      </Card>
    </Page>
  );
}

function Row({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
      <div className="min-w-[220px] flex-1">
        <h2 className="font-semibold text-ink">{title}</h2>
        <p className="text-[12.5px] text-muted">{text}</p>
      </div>
      {children}
    </div>
  );
}

function ResetRow() {
  const [asking, setAsking] = useState(false);
  return (
    <Row title="Reset progress" text="Deletes XP, solved problems, reviews and saved code. This can't be undone.">
      {asking ? (
        <div className="flex gap-2">
          <button className={buttonStyles.secondary} onClick={() => setAsking(false)}>
            Cancel
          </button>
          <button
            className={`${buttonStyles.secondary} !text-bad`}
            onClick={() => {
              resetProgress();
              setAsking(false);
            }}
          >
            Delete everything
          </button>
        </div>
      ) : (
        <button className={buttonStyles.secondary} onClick={() => setAsking(true)}>
          Reset
        </button>
      )}
    </Row>
  );
}

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`h-[22px] w-10 rounded-full p-[3px] transition-colors ${checked ? "bg-primary" : "bg-track"}`}
    >
      <span className={`block size-4 rounded-full transition-transform ${checked ? "translate-x-[18px] bg-white" : "bg-muted"}`} />
    </button>
  );
}
