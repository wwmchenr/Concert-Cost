import type { ReactNode } from "react";

const iconClass = "h-5 w-5 shrink-0";

export function EqualizerBars({ className = "" }: { className?: string }) {
  return (
    <span className={`equalizer ${className}`} aria-hidden>
      <span />
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export function IconTicket({ className = iconClass }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 8a2 2 0 012-2h1v2.5a1.5 1.5 0 003 0V6h6v2.5a1.5 1.5 0 003 0V6h1a2 2 0 012 2v2a2 2 0 010 4v2a2 2 0 01-2 2h-1v-2.5a1.5 1.5 0 00-3 0V16h-6v-2.5a1.5 1.5 0 00-3 0V16H6a2 2 0 01-2-2v-2a2 2 0 010-4V8z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconMic({ className = iconClass }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="9"
        y="3"
        width="6"
        height="11"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M5 11a7 7 0 0014 0M12 18v3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconChart({ className = iconClass }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 19V5M10 19V9M16 19v-6M22 19H2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconSparkle({ className = iconClass }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3l1.2 4.2L17.5 8l-4.3 1.2L12 13.5 10.8 9.2 6.5 8l4.3-1.2L12 3zM5 14l.8 2.8L8.5 17l-2.7.8L5 20.5 3.2 17.8.5 17l2.7-.8L5 14zM19 14l.8 2.8 2.7.8-2.7.8L19 20.5l-1.8-2.7-2.7-.8 2.7-.8L19 14z"
        fill="currentColor"
      />
    </svg>
  );
}

export function IconList({ className = iconClass }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SectionTitle({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <h2 className="card-title text-lg flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/20">
        {icon}
      </span>
      {children}
    </h2>
  );
}

export function PageHeader({
  title,
  description,
  icon,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
}) {
  return (
    <header className="mb-6 sm:mb-8">
      <div className="flex items-start gap-3">
        {icon && (
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 text-primary ring-1 ring-base-300 shadow-sm">
            {icon}
          </span>
        )}
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2 flex-wrap">
            {title}
            <EqualizerBars className="opacity-80" />
          </h2>
          {description && (
            <p className="text-base-content/70 mt-1.5 max-w-2xl">
              {description}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}

function funEmoji(rating: number): string {
  if (rating >= 9) return "🤩";
  if (rating >= 7) return "🔥";
  if (rating >= 6) return "😄";
  if (rating === 5) return "😐";
  if (rating >= 3) return "😕";
  return "💤";
}

export function FunMeter({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-3 w-full">
      <span className="text-3xl leading-none" aria-hidden>
        {funEmoji(rating)}
      </span>
      <div className="flex gap-1 flex-1 max-w-md" role="presentation">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className={`h-7 sm:h-8 flex-1 rounded-sm transition-all duration-200 ${
              i < rating
                ? "bg-gradient-to-t from-primary to-secondary shadow-sm"
                : "bg-base-300/80"
            }`}
          />
        ))}
      </div>
      <span className="text-2xl font-bold tabular-nums text-primary min-w-[2ch]">
        {rating}
      </span>
    </div>
  );
}
