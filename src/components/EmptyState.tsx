"use client";

import Link from "next/link";
import { EqualizerBars, IconMic } from "@/components/concert-ui";

type EmptyStateProps = {
  message: string;
  actionLabel?: string;
  actionHref?: string;
};

export function EmptyState({
  message,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="concert-card">
      <div className="card-body items-center text-center py-14 gap-4">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 text-primary ring-1 ring-primary/20"
          aria-hidden
        >
          <IconMic className="h-8 w-8" />
        </div>
        <EqualizerBars className="scale-125" />
        <p className="text-base-content/80 max-w-md">{message}</p>
        {actionLabel && actionHref && (
          <Link href={actionHref} className="btn btn-primary mt-2 shadow-md">
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
