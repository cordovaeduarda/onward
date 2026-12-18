"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { levelInfo, streak } from "@/lib/progress/model";
import { useNow, useProgress } from "@/lib/progress/store";
import { AccountBox } from "./AccountBox";

type IconType = (props: { className?: string }) => ReactNode;

/** App sidebar: brand on top, navigation sections in the middle, level card at the bottom. */
export function Sidebar({ children }: { children: ReactNode }) {
  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-canvas">
      <Link href="/" className="flex items-center gap-3 px-5 pb-4 pt-5">
        <div className="grid size-9 place-items-center rounded-lg bg-accent font-mono text-xs font-bold text-white">
          AQ
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-zinc-100">AlgoQuest</div>
          <div className="text-xs text-zinc-500">Interview prep</div>
        </div>
      </Link>
      <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 py-2">{children}</nav>
      <LevelCard />
      <AccountBox />
    </aside>
  );
}

export function SidebarSection({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <div>
      {title && <div className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">{title}</div>}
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
  const className = `group flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
    active ? "bg-raised font-medium text-zinc-100" : muted ? "text-zinc-600" : "text-zinc-400 hover:bg-raised/60 hover:text-zinc-200"
  }`;
  const content = (
    <>
      {Icon && <Icon className={`size-[18px] shrink-0 ${active ? "text-blue-400" : "text-zinc-500 group-hover:text-zinc-300"}`} />}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {!!badge && <span className="rounded-full bg-accent px-1.5 text-[11px] font-semibold leading-[18px] text-white">{badge}</span>}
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
    <div className="mx-3 mb-2 mt-3 rounded-lg border border-line bg-surface p-3.5">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-semibold text-zinc-100">Level {level}</span>
        <span className="font-mono text-[11px] text-zinc-500">
          {current}/{needed} XP
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-raised">
        <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${(current / needed) * 100}%` }} />
      </div>
      <div className="mt-2.5 text-xs text-zinc-500">
        <span className="font-medium text-zinc-300">{days}</span> day streak · <span className="font-medium text-zinc-300">{progress.xp}</span> XP total
      </div>
    </div>
  );
}
