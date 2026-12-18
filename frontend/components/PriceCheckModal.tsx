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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-surface border border-white/10 rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl">
        <h2 className="text-lg font-semibold text-text-primary mb-2">Price Updated</h2>
        {changed ? (
          <p className="text-text-muted mb-4">
            Price changed from{' '}
            <span className="text-text-primary font-medium">₹{oldPrice.toLocaleString('en-IN')}</span>{' '}to{' '}
            <span className={`font-medium ${diff > 0 ? 'text-red-400' : 'text-green-400'}`}>
              ₹{newPrice.toLocaleString('en-IN')}
            </span>{' '}
            since we last checked. Continue to {platform}?
          </p>
        ) : (
          <p className="text-text-muted mb-4">Price is still ₹{newPrice.toLocaleString('en-IN')}. Continue to {platform}?</p>
        )}
        <p className="text-xs text-text-muted mb-4">Sandbox fare from LiteAPI. Final price on the platform may differ.</p>
        <div className="flex gap-3">
          <button
            onClick={onContinue}
            className="flex-1 bg-accent text-background font-medium py-2 rounded-lg hover:bg-sky-400 transition-colors"
          >
            Continue
          </button>
          <button
            onClick={onCancel}
            className="flex-1 bg-white/10 text-text-primary font-medium py-2 rounded-lg hover:bg-white/20 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
