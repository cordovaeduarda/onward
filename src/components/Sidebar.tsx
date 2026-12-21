"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CATALOG, getProblem } from "@/content";
import { closeMenuOnSmallScreen, setMenuOpen, useMenuOpen } from "@/lib/prefs";
import { levelInfo } from "@/lib/progress/model";
import { useHydrated, useNow, useProgress } from "@/lib/progress/store";
import { dueReviews, isProblemUnlocked, nextNewProblem, problemsInPattern } from "@/lib/progress/unlocks";
import type { Problem } from "@/lib/types";
import { AccountLink } from "./AccountLink";
import { CheckIcon, CircleIcon, HomeIcon, ListIcon, LockIcon, PanelIcon, ProgressBar, ReviewIcon, SettingsIcon, Wordmark, type IconType } from "./ui";

/** The left menu. Its hidden state is a CSS rule on <html data-menu>, so it never flashes on load. */
export function Sidebar() {
  const open = useMenuOpen();
  return (
    <div className="menu-space shrink-0">
      <aside className="menu relative h-dvh overflow-hidden border-r border-line bg-side">
        <button
          onClick={() => setMenuOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Hide the menu" : "Show the menu"}
          title={open ? "Hide the menu" : "Show the menu"}
          className="absolute right-2.5 top-4 z-10 grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-hover hover:text-ink"
        >
          <PanelIcon />
        </button>
        <div className="menu-content flex h-full w-[247px] flex-col overflow-y-auto px-3 py-4">
          <Link href="/" className="mb-3.5 w-fit px-2.5 py-1">
            <Wordmark />
          </Link>
          <MenuLinks />
        </div>
      </aside>
    </div>
  );
}

function MenuLinks() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const progress = useProgress();
  const now = useNow();
  const problem = pathname.startsWith("/problems/") ? getProblem(pathname.split("/")[2]) : undefined;
  const due = now ? dueReviews(CATALOG, progress, now) : [];
  const next = nextNewProblem(CATALOG, progress);
  const { level, current, needed } = levelInfo(progress.xp);

  return (
    <>
      <nav aria-label="Main">
        <MenuItem href="/" icon={HomeIcon} label="Home" active={pathname === "/"} />
        <MenuItem href="/problems" icon={ListIcon} label="Problems" active={pathname === "/problems"} />
        <MenuItem
          href="/reviews"
          icon={ReviewIcon}
          label="Reviews"
          active={pathname === "/reviews"}
          trailing={due.length > 0 && <span className="rounded-full bg-track px-[7px] text-xs leading-[18px]">{due.length}</span>}
        />
        <MenuItem href="/settings" icon={SettingsIcon} label="Settings" active={pathname === "/settings"} />
      </nav>

      {/* Progress is only known in the browser, so the rest waits for it instead of showing defaults. */}
      {hydrated && (
        <>
          {problem ? (
            <nav aria-label="Problems in this pattern">
              <MenuLabel>{CATALOG.patterns.find((p) => p.id === problem.pattern)!.name}</MenuLabel>
              {problemsInPattern(CATALOG, problem.pattern).map((p) => (
                <SiblingItem key={p.id} problem={p} active={p.id === problem.id} />
              ))}
            </nav>
          ) : (
            (due.length > 0 || next) && (
              <nav aria-label="Up next">
                <MenuLabel>Up next</MenuLabel>
                {due.slice(0, 3).map((p) => (
                  <MenuItem key={p.id} href={`/problems/${p.id}`} icon={ReviewIcon} label={p.title} />
                ))}
                {next && <MenuItem href={`/problems/${next.id}`} icon={CircleIcon} label={next.title} />}
              </nav>
            )
          )}
          <div className="mt-auto px-2.5 pb-2.5 pt-4">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-semibold text-ink">Level {level}</span>
              <span className="text-[12.5px] tabular-nums text-muted">
                {current} / {needed} XP
              </span>
            </div>
            <ProgressBar value={current} max={needed} label={`Progress to level ${level + 1}`} />
          </div>
          <AccountLink />
        </>
      )}
    </>
  );
}

const MenuLabel = ({ children }: { children: ReactNode }) => <div className="px-2.5 pb-1.5 pt-[18px] text-xs font-semibold text-muted">{children}</div>;

const itemStyle = "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 transition-colors";

function MenuItem({ href, icon: Icon, label, active, trailing }: { href: string; icon?: IconType; label: string; active?: boolean; trailing?: ReactNode }) {
  return (
    <Link
      href={href}
      onClick={closeMenuOnSmallScreen}
      aria-current={active ? "page" : undefined}
      className={`${itemStyle} ${active ? "bg-selected font-semibold text-ink" : "hover:bg-hover"}`}
    >
      {Icon && <Icon />}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing}
    </Link>
  );
}

function SiblingItem({ problem, active }: { problem: Problem; active: boolean }) {
  const progress = useProgress();
  if (!isProblemUnlocked(CATALOG, progress, problem)) {
    return (
      <div className={`${itemStyle} text-muted opacity-70`}>
        <span className="min-w-0 flex-1 truncate">{problem.title}</span>
        <LockIcon className="size-3.5" />
      </div>
    );
  }
  return (
    <MenuItem
      href={`/problems/${problem.id}`}
      label={problem.title}
      active={active}
      trailing={progress.problems[problem.id] && <CheckIcon className="size-4 text-good" />}
    />
  );
}
