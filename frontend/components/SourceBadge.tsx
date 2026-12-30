'use client';

interface SourceBadgeProps {
  source: 'api' | 'sample' | string;
  type?: 'flight' | 'hotel';
}

export function SourceBadge({ source, type }: SourceBadgeProps) {
  if (source === 'sample') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning/10 text-warning border border-warning/20">
        <span className="pulse-dot amber" />
        Sample data
      </span>
    );
  }
  // Flights are reference fares, hotels are closer to actual rates
  const label = type === 'flight' ? 'Reference · LiteAPI' : 'Live · LiteAPI';
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/10 text-success border border-success/20">
      <span className="pulse-dot green" />
      {label}
    </span>
  );
}
