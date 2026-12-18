"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { levelInfo, streak } from "@/lib/progress/model";
import { useNow, useProgress } from "@/lib/progress/store";
import { AccountBox } from "./AccountBox";
import { FlameIcon, Logo, ProgressBar } from "./ui";

type IconType = (props: { className?: string }) => ReactNode;

/** App sidebar: brand on top, navigation sections in the middle, level card at the bottom. */
export function Sidebar({ children }: { children: ReactNode }) {
  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-canvas">
      <Link href="/" className="flex items-center gap-3 px-5 pb-5 pt-5">
        <Logo />
        <div className="leading-tight">
          <div className="text-[15px] font-semibold tracking-tight text-zinc-50">AlgoQuest</div>
          <div className="text-xs text-zinc-500">Interview prep</div>
        </div>
      </Link>
      <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 pb-2">{children}</nav>
      <LevelCard />
      <AccountBox />
    </aside>
  );
}

export function SidebarSection({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <div>
      {title && <div className="mb-1.5 truncate px-3 text-[11px] font-medium text-zinc-600">{title}</div>}
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

export function SidebarItem({
  icon: Icon,
  label,
  active,
  onClick,
  href,
  badge,
  trailing,
  muted,
}: {
  icon?: IconType;
  label: ReactNode;
  active?: boolean;
  onClick?: () => void;
  href?: string;
  badge?: number;
  trailing?: ReactNode;
  muted?: boolean;
}) {
  const className = `group relative flex w-full items-center gap-3 rounded-lg px-3 py-[7px] text-left text-[13.5px] transition-colors ${
    active
      ? "bg-white/[0.06] font-medium text-zinc-50 before:absolute before:inset-y-2 before:-left-3 before:w-[3px] before:rounded-r-full before:bg-accent"
      : muted
        ? "text-zinc-600"
        : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
  }`;
  const content = (
    <>
      {Icon && <Icon className={`size-[18px] shrink-0 ${active ? "text-accent-soft" : "text-zinc-500 group-hover:text-zinc-300"}`} />}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {!!badge && <span className="rounded-full bg-accent/20 px-1.5 text-[11px] font-semibold leading-[18px] text-accent-soft">{badge}</span>}
      {trailing}
    </>
  );
  return (
    <li>
      {href ? (
        <Link href={href} className={className} aria-current={active ? "page" : undefined}>
          {content}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={className} aria-current={active ? "page" : undefined}>
          {content}
        </button>
      )}
    </li>
  );
}

function LevelCard() {
  const progress = useProgress();
  const now = useNow();
  const { level, current, needed } = levelInfo(progress.xp);
  const days = now ? streak(progress.activeDays, now) : 0;
  return (
    <div className="card-edge mx-3 mb-2 mt-3 rounded-xl border border-line bg-surface p-3.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-zinc-100">Level {level}</span>
        <span className={`flex items-center gap-1 text-xs font-medium ${days > 0 ? "text-orange-300" : "text-zinc-600"}`} title="Day streak">
          <FlameIcon className="size-3.5" />
          {days}
        </span>
      </div>
      <ProgressBar value={current} max={needed} className="mt-2.5" />
      <div className="mt-2 flex justify-between text-[11px] text-zinc-500">
        <span className="tabular-nums">
          {current} / {needed} XP
        </span>
        <span>Level {level + 1}</span>
      </div>
    </div>
  );
}
