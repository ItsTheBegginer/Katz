'use client';
import { useState } from 'react';
import { BuddyResponse, SearchParams } from '@/lib/types';

interface BuddyPanelProps {
  buddy: BuddyResponse | null;
  loading: boolean;
  searchParams: SearchParams | null;
  onChat: (message: string) => void;
}

export function BuddyPanel({ buddy, loading, onChat }: BuddyPanelProps) {
  const [input, setInput] = useState('');
  return (
    <div className="bg-surface border border-white/10 rounded-2xl flex flex-col h-full min-h-[400px]">
      <div className="p-4 border-b border-white/10">
        <h2 className="font-semibold text-text-primary flex items-center gap-2">🐱 Katz says</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex items-center gap-2 text-text-muted">
            <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            Thinking...
          </div>
        ) : buddy ? (
          <div>
            <p className="text-text-primary text-sm leading-relaxed mb-4">{buddy.verdict}</p>
            {buddy.proscons.length > 0 && (
              <ul className="space-y-1">
                {buddy.proscons.map((item, i) => (
                  <li key={i} className="text-sm text-text-muted flex gap-2">
                    <span className="text-accent mt-0.5">›</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
            {buddy.error && (
              <p className="text-xs text-amber-400 mt-3">Note: {buddy.error}</p>
            )}
          </div>
        ) : (
          <p className="text-text-muted text-sm">Search for a trip to get Katz&apos;s verdict.</p>
        )}
      </div>
      {buddy && (
        <div className="p-4 border-t border-white/10">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && input.trim()) { onChat(input.trim()); setInput(''); } }}
              placeholder="Ask a follow-up..."
              className="flex-1 bg-background border border-white/20 rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent"
            />
            <button
              onClick={() => { if (input.trim()) { onChat(input.trim()); setInput(''); } }}
              className="bg-accent text-background px-3 py-2 rounded-lg text-sm font-medium hover:bg-sky-400 transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
