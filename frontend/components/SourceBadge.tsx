'use client';
export function SourceBadge({ source }: { source: 'api' | 'sample' | string }) {
  if (source === 'sample') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-500/20 text-amber-400 border border-amber-500/30">
        ⚠ Sample data
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-sky-500/20 text-sky-400 border border-sky-500/30">
      ● Live · LiteAPI
    </span>
  );
}
