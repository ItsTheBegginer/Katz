'use client';

interface PriceCheckModalProps {
  oldPrice: number;
  newPrice: number;
  platform: string;
  url: string;
  onContinue: () => void;
  onCancel: () => void;
}

export function PriceCheckModal({ oldPrice, newPrice, platform, onContinue, onCancel }: PriceCheckModalProps) {
  const changed = oldPrice !== newPrice;
  const diff = newPrice - oldPrice;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onCancel}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal card */}
      <div
        className="relative glass-card rounded-2xl p-6 max-w-sm w-full shadow-card fade-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="flex justify-center mb-5">
          <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-2xl">
            🔄
          </div>
        </div>

        {/* Title */}
        <h2 className="text-lg font-semibold text-text-primary text-center mb-1">
          Price check
        </h2>
        <p className="text-text-muted text-xs text-center mb-5">
          Fares are from &gt;10 minutes ago — confirm before booking
        </p>

        {/* Price comparison */}
        <div className="bg-white/4 rounded-xl p-4 mb-5 flex items-center justify-center gap-4">
          <div className="text-center">
            <p className="text-xs text-text-muted mb-1">Quoted</p>
            <p className="text-xl font-bold text-text-muted line-through">
              ₹{oldPrice.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="text-text-muted text-xl">→</div>
          <div className="text-center">
            <p className="text-xs text-text-muted mb-1">Current</p>
            <p className={`text-xl font-bold ${changed ? (diff > 0 ? 'text-red-400' : 'text-success') : 'text-text-primary'}`}>
              ₹{newPrice.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {changed && (
          <p className={`text-xs text-center mb-4 ${diff > 0 ? 'text-red-400' : 'text-success'}`}>
            {diff > 0 ? '↑' : '↓'} ₹{Math.abs(diff).toLocaleString('en-IN')} {diff > 0 ? 'more' : 'cheaper'} than quoted
          </p>
        )}

        <p className="text-xs text-text-muted text-center mb-5">
          Sandbox fare from LiteAPI. Final price on {platform} may differ.
        </p>

        {/* Buttons */}
        <div className="flex gap-3">
          <button onClick={onContinue}
            className="flex-1 bg-gradient-to-r from-accent to-indigo text-white font-medium py-2.5 rounded-xl hover:-translate-y-0.5 hover:shadow-glow-blue transition-all duration-150 text-sm">
            Continue to {platform}
          </button>
          <button onClick={onCancel}
            className="flex-1 bg-white/5 border border-white/10 text-text-muted font-medium py-2.5 rounded-xl hover:bg-white/10 hover:text-text-primary transition-all duration-150 text-sm">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
