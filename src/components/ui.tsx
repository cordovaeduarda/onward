import { useId, type ReactNode } from "react";
import type { Difficulty } from "@/lib/types";

/* ---------- Icons (inline, stroke) ---------- */

const icon = (path: ReactNode) =>
  function Icon({ className = "size-4" }: { className?: string }) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
        {path}
      </svg>
    );
  };

export const LockIcon = icon(<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>);
export const CheckIcon = icon(<path d="M5 12.5l4.5 4.5L19 7.5" />);
export const RepeatIcon = icon(<><path d="M17 2l3 3-3 3" /><path d="M4 11V9a4 4 0 0 1 4-4h12" /><path d="M7 22l-3-3 3-3" /><path d="M20 13v2a4 4 0 0 1-4 4H4" /></>);
export const CircleIcon = icon(<circle cx="12" cy="12" r="7" />);
export const ArrowLeftIcon = icon(<path d="M19 12H5M11 18l-6-6 6-6" />);
export const ArrowRightIcon = icon(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ExternalIcon = icon(<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />);
export const HomeIcon = icon(<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>);
export const LayersIcon = icon(<><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" /></>);
export const SettingsIcon = icon(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>);
export const FileIcon = icon(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>);
export const BulbIcon = icon(<><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z" /></>);
export const CodeIcon = icon(<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />);
export const ChatIcon = icon(<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />);
export const FlameIcon = icon(<path d="M12 3c.5 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2.5 2 3-.5-3 0-5.5 1-8.5z" />);
export const BoltIcon = icon(<path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z" />);
export const TargetIcon = icon(<><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r=".6" fill="currentColor" /></>);
export const PlayIcon = icon(<path d="M8 5.5v13l10-6.5-10-6.5z" />);
export const SendIcon = icon(<path d="M4 12l16-8-6 16-2.5-6.5L4 12z" />);

/* ---------- Building blocks ---------- */

const DIFFICULTY_PILL: Record<Difficulty, string> = {
  easy: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/20",
  medium: "bg-amber-400/10 text-amber-300 ring-amber-400/20",
  hard: "bg-rose-400/10 text-rose-300 ring-rose-400/20",
};
export const DIFFICULTY_DOT: Record<Difficulty, string> = { easy: "bg-emerald-400", medium: "bg-amber-400", hard: "bg-rose-400" };

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${DIFFICULTY_PILL[difficulty]}`}>
      {difficulty}
    </span>
  );
}

export function ProgressBar({ value, max, className = "" }: { value: number; max: number; className?: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className={`h-1.5 overflow-hidden rounded-full bg-white/[0.06] ${className}`}>
      <div className="bg-progress h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Circular progress with the accent gradient; children go in the middle. */
export function Ring({ value, max, size = 64, stroke = 6, children }: { value: number; max: number; size?: number; stroke?: number; children?: ReactNode }) {
  const id = useId();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = max ? Math.min(1, value / max) : 0;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6d6aff" />
            <stop offset="100%" stopColor="#4fb3ff" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(255 255 255 / 0.06)" strokeWidth={stroke} />
        {pct > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#${id})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct)}
            className="transition-[stroke-dashoffset] duration-700"
          />
        )}
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card-edge rounded-xl border border-line bg-surface ${className}`}>{children}</div>;
}

export function Count({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-accent/20 px-1.5 text-[10px] font-semibold leading-4 text-accent-soft">{children}</span>;
}

/** The brand mark: a small gradient tile. */
export function Logo({ className = "size-9" }: { className?: string }) {
  return (
    <div className={`bg-progress grid shrink-0 place-items-center rounded-[10px] shadow-[0_6px_20px_-6px_rgba(109,106,255,0.7)] ${className}`}>
      <svg viewBox="0 0 24 24" className="size-[55%] text-white" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M5 19L12 5l7 14" />
        <path d="M8.5 13h7" />
      </svg>
    </div>
  );
}

/** Segmented tabs, used for secondary panels (e.g. test results / console). */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className = "",
}: {
  tabs: { id: T; label: ReactNode }[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div role="tablist" className={`inline-flex gap-0.5 rounded-lg bg-white/[0.04] p-0.5 ring-1 ring-inset ring-line ${className}`}>
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            value === t.id ? "bg-raised text-zinc-100 shadow-sm ring-1 ring-inset ring-white/[0.06]" : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export const buttonStyles = {
  primary:
    "inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_6px_18px_-8px_rgba(109,106,255,0.9)] transition-colors hover:bg-accent-hover disabled:opacity-50",
  secondary:
    "inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-3.5 py-1.5 text-sm font-medium text-zinc-200 ring-1 ring-inset ring-white/[0.06] transition-colors hover:bg-white/[0.1] disabled:opacity-50",
  ghost: "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-zinc-400 transition-colors hover:bg-white/[0.05] hover:text-zinc-200",
};
