'use client';

interface SourceBadgeProps {
  source: 'api' | 'sample' | 'cache' | string;
}

export function SourceBadge({ source }: SourceBadgeProps) {
  if (source === 'sample') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning/10 text-warning border border-warning/20">
        <span className="pulse-dot amber" />
        Sample data
      </span>
    );
  }
  if (source === 'cache') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent/10 text-accent border border-accent/20">
        <span className="pulse-dot blue" />
        Cached
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/10 text-success border border-success/20">
      <span className="pulse-dot green" />
      Live · LiteAPI
    </span>
  );
}
