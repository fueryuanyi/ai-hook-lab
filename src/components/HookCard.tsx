'use client';

import { useState, useCallback } from 'react';
import type { HookResult } from '@/lib/types';
import { STYLE_MAP } from '@/lib/types';
import { useGenerationStore } from '@/lib/store';

interface HookCardProps {
  hook: HookResult;
  index: number;
}

/* ─── Score Badge ──────────────────────────────────── */
function ScoreBadge({ score }: { score: number }) {
  const getColor = (s: number) => {
    if (s >= 9) return { bg: '#d1fae5', text: '#059669', ring: '#10b981' };
    if (s >= 8) return { bg: '#dbeafe', text: '#2563eb', ring: '#3b82f6' };
    if (s >= 7) return { bg: '#fef3c7', text: '#b45309', ring: '#f59e0b' };
    return { bg: '#fee2e2', text: '#b91c1c', ring: '#ef4444' };
  };

  const c = getColor(score);
  const circumference = 2 * Math.PI * 18; // r=18

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: 44, height: 44 }}>
      <svg width={44} height={44} className="-rotate-90">
        <circle cx={22} cy={22} r={18} fill="none" stroke={c.bg} strokeWidth={3.5} />
        <circle
          cx={22} cy={22} r={18}
          fill="none"
          stroke={c.ring}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (score / 10) * circumference}
          style={{ transition: 'stroke-dashoffset 0.6s ease-out' }}
        />
      </svg>
      <span className="absolute text-xs font-extrabold" style={{ color: c.text }}>
        {score.toFixed(0)}
      </span>
    </div>
  );
}

/* ─── Main Component ───────────────────────────────── */
export default function HookCard({ hook, index }: HookCardProps) {
  const [copied, setCopied] = useState(false);
  const toggleFavorite = useGenerationStore((s) => s.toggleFavorite);
  const addToast = useGenerationStore((s) => s.addToast);

  const styleInfo = STYLE_MAP[hook.style] || { label: hook.styleLabel, emoji: '🏷️', color: '#6c5ce7' };

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(hook.content);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = hook.content;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    addToast('已复制到剪贴板', 'success');
    setTimeout(() => setCopied(false), 1800);
  }, [hook.content, addToast]);

  const handleFavorite = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      toggleFavorite(hook);
    },
    [hook, toggleFavorite]
  );

  return (
    <div
      className="card-interactive p-5 relative group"
      onClick={handleCopy}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') handleCopy(); }}
    >
      {/* Copy toast inline */}
      {copied && (
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold animate-scale-in z-10"
          style={{ background: 'var(--success)', color: '#fff' }}
        >
          ✓ 已复制
        </div>
      )}

      {/* Number */}
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-xs font-bold px-2 py-0.5 rounded-md"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          #{index + 1}
        </span>
        <ScoreBadge score={hook.score} />
      </div>

      {/* Content */}
      <p
        className="text-[15px] font-medium leading-relaxed mb-4 pr-4"
        style={{ color: 'var(--text-primary)' }}
      >
        {hook.content}
      </p>

      {/* Bottom row */}
      <div className="flex items-center justify-between">
        <span
          className="tag"
          style={{
            background: `${styleInfo.color}14`,
            color: styleInfo.color,
          }}
        >
          {styleInfo.emoji} {styleInfo.label}
        </span>

        <button
          onClick={handleFavorite}
          className="p-1.5 rounded-lg transition-colors hover:bg-gray-100"
          title={hook.isFavorite ? '取消收藏' : '收藏'}
        >
          {hook.isFavorite ? (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#ef4444">
              <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" style={{ color: 'var(--text-muted)' }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          )}
        </button>
      </div>

      {/* Reason (visible on hover) */}
      <div
        className="mt-3 pt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{ borderTop: '1px solid var(--border-light)' }}
      >
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>💡 </span>
          {hook.reason}
        </p>
      </div>
    </div>
  );
}
