import type { ReactNode } from "react";
import type { Difficulty } from "@/lib/types";

/* ---------- Icons (16px grid, stroke) ---------- */

export type IconType = (props: { className?: string }) => ReactNode;

const icon = (path: ReactNode, solid = false): IconType =>
  function Icon({ className = "size-4" }) {
    return (
      <svg
        viewBox="0 0 16 16"
        fill={solid ? "currentColor" : "none"}
        stroke={solid ? "none" : "currentColor"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`shrink-0 ${className}`}
        aria-hidden
      >
        {path}
      </svg>
    );
  };

export const HomeIcon = icon(<path d="M2.5 7.5L8 3l5.5 4.5V13h-4V9.5h-3V13h-4z" />);
export const ListIcon = icon(<path d="M6 4h7M6 8h7M6 12h7M3 4h.01M3 8h.01M3 12h.01" />);
export const ReviewIcon = icon(<path d="M13 8a5 5 0 1 1-1.5-3.5L13 6M13 3v3h-3" />);
export const SettingsIcon = icon(<><path d="M2.5 5h6M11.5 5h2M2.5 11h2M7.5 11h6" /><circle cx="10" cy="5" r="1.5" /><circle cx="6" cy="11" r="1.5" /></>);
export const PanelIcon = icon(<><rect x="2.5" y="3" width="11" height="10" rx="1.5" /><path d="M6.5 3v10" /></>);
export const CircleIcon = icon(<circle cx="8" cy="8" r="5" />);
export const CheckIcon = icon(<path d="M3.5 8.5l3 3 6-7" />);
export const CrossIcon = icon(<path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />);
export const MinusIcon = icon(<path d="M4 8h8" />);
export const AlertIcon = icon(<><circle cx="8" cy="8" r="5.5" /><path d="M8 5.2v3.2M8 10.8h.01" /></>);
export const LockIcon = icon(<><rect x="3.5" y="7" width="9" height="6.5" rx="1" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></>);
export const ChevronRightIcon = icon(<path d="M6 4l4 4-4 4" />);
export const ChevronLeftIcon = icon(<path d="M10 4L6 8l4 4" />);
export const ChatIcon = icon(<path d="M2.5 3h11v8H8l-3 2.5V11H2.5z" />);
export const CodeIcon = icon(<path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5" />);
export const ExternalIcon = icon(<path d="M6.5 3.5H3v9.5h9.5V9.5M9.5 3h3.5v3.5M13 3L7.5 8.5" />);
export const KeyboardIcon = icon(<><rect x="1.5" y="4" width="13" height="8.5" rx="1.5" /><path d="M4 6.8h.01M6.7 6.8h.01M9.3 6.8h.01M12 6.8h.01M5 9.8h6" /></>);
export const ClockIcon = icon(<><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3l2 1.5" /></>);
export const PauseIcon = icon(<path d="M5.5 4v8M10.5 4v8" />);
export const PlayIcon = icon(<path d="M4 2.8v10.4L13 8z" />, true);
export const SendIcon = icon(<path d="M14 2L1.8 6.7l4.7 2.8L9.3 14zM6.5 9.5L14 2" />);
export const ArrowUpIcon = icon(<path d="M8 13V3.5M4 7.5l4-4 4 4" />);

/* ---------- Brand ---------- */

/** The O of Big O, followed by an arrow forward. Same drawing as app/icon.svg. */
export function Wordmark() {
  return (
    <span className="flex items-center gap-2 text-base font-semibold text-ink">
      <svg viewBox="0 0 32 32" className="size-[22px] shrink-0" aria-hidden>
        <rect width="32" height="32" rx="8" className="fill-primary" />
        <g fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12.5" cy="16" r="6.6" />
          <path d="M22.4 10L27 16l-4.6 6" />
        </g>
      </svg>
      <span>
        O<span className="text-accent">(n)</span>ward
      </span>
    </span>
  );
}

/* ---------- Class names shared by buttons and links ---------- */

const button = "inline-flex items-center justify-center whitespace-nowrap rounded-md border px-3.5 py-1.5 font-medium transition-colors disabled:opacity-60";
export const buttonStyles = {
  primary: `${button} border-transparent bg-primary text-white hover:bg-[#3a77dd]`,
  secondary: `${button} border-line bg-card text-ink hover:bg-selected`,
  /** Text only, with a background on hover. */
  quiet: "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-[13px] font-medium text-body transition-colors hover:bg-selected hover:text-ink disabled:opacity-60",
};

/* ---------- Building blocks ---------- */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-[10px] border border-line bg-card ${className}`}>{children}</section>;
}

export function CardHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex min-h-12 items-center gap-3 border-b border-line px-4 py-2.5">
      <h2 className="flex-1 text-base font-semibold text-ink">{title}</h2>
      {children}
    </div>
  );
}

export function PageTitle({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        {children && <p className="text-muted">{children}</p>}
      </div>
      {action}
    </header>
  );
}

/** Scrolling page body with the standard width. */
export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-[1080px] px-4 pb-12 pt-7 sm:px-7">{children}</div>
    </main>
  );
}

const DIFFICULTY_COLOR: Record<Difficulty, string> = { easy: "text-good", medium: "text-warn", hard: "text-bad" };

export function DifficultyLabel({ difficulty }: { difficulty: Difficulty }) {
  return <span className={`text-[12.5px] capitalize ${DIFFICULTY_COLOR[difficulty]}`}>{difficulty}</span>;
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-1.5 overflow-hidden rounded-full bg-track">
      <div className="h-full bg-accent transition-[width] duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Circular progress (0 to 1). Children go in the middle. */
export function Ring({ value, size, stroke, children }: { value: number; size: number; stroke: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const circle = { cx: size / 2, cy: size / 2, r, fill: "none", strokeWidth: stroke };
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle {...circle} stroke="var(--track)" />
        {value > 0 && (
          <circle {...circle} stroke="var(--accent)" strokeDasharray={`${Math.min(1, value) * c} ${c}`} className="ring-fill transition-[stroke-dasharray] duration-500" />
        )}
      </svg>
      <span className="relative leading-none">{children}</span>
    </span>
  );
}

/** Numbered circle used by the path, the steps and the plan. */
export function StepNode({ state, children, size = 30 }: { state: "todo" | "current" | "done"; children: ReactNode; size?: number }) {
  const look = {
    todo: "border-line bg-card text-muted",
    current: "border-primary bg-primary text-white",
    done: "border-line bg-card text-good",
  }[state];
  return (
    <span className={`grid shrink-0 place-items-center rounded-full border font-semibold transition-colors ${size < 28 ? "text-xs" : "text-[13px]"} ${look}`} style={{ width: size, height: size }}>
      {state === "done" ? <CheckIcon className="size-3.5" /> : children}
    </span>
  );
}

/** Opens downward with an animation. */
export function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div className="fold" data-open={open}>
      <div>{children}</div>
    </div>
  );
}

export const FoldArrow = ({ open, className = "size-4" }: { open: boolean; className?: string }) => (
  <ChevronRightIcon className={`text-muted transition-transform duration-200 ${open ? "rotate-90" : ""} ${className}`} />
);

/** A row of options where one is chosen. */
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-lg border border-line p-[3px]">
      {options.map((o) => (
        <button
          key={o.id}
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-[5px] px-3 py-1 text-[13px] transition-colors ${value === o.id ? "bg-selected font-semibold text-ink" : "hover:bg-hover"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, small }: { tabs: { id: T; label: string }[]; value: T; onChange: (id: T) => void; small?: boolean }) {
  return (
    <div role="tablist" className={`-mb-px flex gap-[22px] ${small ? "text-[13px]" : ""}`}>
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`whitespace-nowrap border-b-2 pb-2.5 pt-2 transition-colors ${value === t.id ? "border-accent font-semibold text-ink" : "border-transparent text-muted hover:text-ink"}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
