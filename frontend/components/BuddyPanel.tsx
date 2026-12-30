'use client';
import { useState } from 'react';
import { BuddyResponse, SearchParams } from '@/lib/types';

interface BuddyPanelProps {
  buddy: BuddyResponse | null;
  loading: boolean;
  searchParams: SearchParams | null;
  onChat: (message: string) => void;
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-2">
      <span className="bounce-dot" />
      <span className="bounce-dot" />
      <span className="bounce-dot" />
    </div>
  );
}

function SkeletonLine({ w }: { w: string }) {
  return <div className={`skeleton-shimmer h-3 rounded-full bg-white/5 ${w} mb-2`} />;
}

export function BuddyPanel({ buddy, loading, onChat }: BuddyPanelProps) {
  const [input, setInput] = useState('');

  const pros = buddy?.proscons.filter(x => !x.startsWith('❌') && !x.toLowerCase().includes('con:')) ?? [];
  const cons = buddy?.proscons.filter(x => x.startsWith('❌') || x.toLowerCase().includes('con:')) ?? [];
  // If no explicit split, divide in half
  const allItems = buddy?.proscons ?? [];
  const displayPros = pros.length > 0 ? pros : allItems.slice(0, Math.ceil(allItems.length / 2));
  const displayCons = cons.length > 0 ? cons : allItems.slice(Math.ceil(allItems.length / 2));

  function cleanItem(item: string) {
    return item.replace(/^(✅|❌|pros?:|cons?:)\s*/i, '').trim();
  }

  return (
    <div className="bg-surface border border-white/8 rounded-2xl flex flex-col overflow-hidden"
         style={{ minHeight: 420 }}>
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/8 flex items-center gap-2.5">
        <span className="text-lg">🤖</span>
        <div>
          <h2 className="font-semibold text-text-primary text-sm leading-none">Katz says</h2>
          <p className="text-xs text-text-muted mt-0.5">AI travel companion</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-xs text-success">
          <span className="pulse-dot green" />
          <span className="hidden sm:inline">Active</span>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {loading ? (
          <div>
            <SkeletonLine w="w-full" />
            <SkeletonLine w="w-5/6" />
            <SkeletonLine w="w-4/6" />
            <div className="mt-3">
              <TypingIndicator />
            </div>
          </div>
        ) : buddy ? (
          <div className="fade-in space-y-4">
            {/* Verdict card */}
            <div className="rounded-xl bg-katz-indigo/8 border border-katz-indigo/20 p-4">
              <p className="text-text-primary text-sm leading-relaxed">
                {buddy.verdict}
              </p>
            </div>

            {/* Pros / Cons */}
            {allItems.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {displayPros.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-success mb-2 uppercase tracking-wider">Pros</p>
                    <ul className="space-y-1.5">
                      {displayPros.map((item, i) => (
                        <li key={i} className="text-xs text-text-muted flex gap-1.5">
                          <span className="text-success mt-0.5 shrink-0">✅</span>
                          <span>{cleanItem(item)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {displayCons.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-warning mb-2 uppercase tracking-wider">Cons</p>
                    <ul className="space-y-1.5">
                      {displayCons.map((item, i) => (
                        <li key={i} className="text-xs text-text-muted flex gap-1.5">
                          <span className="text-red-400 mt-0.5 shrink-0">❌</span>
                          <span>{cleanItem(item)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {buddy.error && (
              <p className="text-xs text-warning/80 bg-warning/8 border border-warning/20 rounded-lg px-3 py-2">
                ⚠ {buddy.error}
              </p>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-3xl mb-3">🤖</div>
            <p className="text-text-muted text-sm">
              Search for a trip to get Katz&apos;s verdict.
            </p>
          </div>
        )}
      </div>

      {/* Chat input */}
      <div className="px-4 py-4 border-t border-white/8">
        <div className="flex items-center gap-2 bg-background/60 border border-white/10 rounded-full px-4 py-2 focus-within:border-accent/50 focus-within:ring-1 focus-within:ring-accent/20 transition-all duration-150">
          <span className="text-text-muted text-sm">✨</span>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && input.trim()) {
                onChat(input.trim());
                setInput('');
              }
            }}
            placeholder="Ask Katz anything..."
            className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
          />
          <button
            onClick={() => { if (input.trim()) { onChat(input.trim()); setInput(''); } }}
            disabled={!input.trim()}
            className="text-xs px-3 py-1 bg-accent/20 text-accent rounded-full hover:bg-accent/30 transition-colors disabled:opacity-30 disabled:cursor-not-allowed font-medium"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
