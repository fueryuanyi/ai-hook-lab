'use client';

import { useState } from 'react';
import { useGenerationStore } from '@/lib/store';
import { PLATFORMS, CONTENT_TYPES, STYLE_MAP } from '@/lib/types';
import type { HistoryRecord, HookResult } from '@/lib/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (record: HistoryRecord) => void;
}

type Tab = 'history' | 'favorites';

function formatTime(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60_000) return '刚刚';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`;
  return new Date(ts).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
}

export default function HistorySidebar({ isOpen, onClose, onSelect }: Props) {
  const {
    history, favorites,
    removeFromHistory, clearHistory,
    toggleFavorite,
  } = useGenerationStore();

  const [tab, setTab] = useState<Tab>('history');

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: 'rgba(0,0,0,0.3)' }}
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed right-0 top-0 h-full w-full sm:w-96 z-50 transition-transform duration-250 ease-out flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{
          background: 'var(--bg-surface)',
          borderLeft: '1px solid var(--border-light)',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.06)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between p-5"
          style={{ borderBottom: '1px solid var(--border-light)' }}
        >
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            {tab === 'history' ? '历史记录' : '我的收藏'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            style={{ color: 'var(--text-muted)' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex" style={{ borderBottom: '1px solid var(--border-light)' }}>
          {([
            ['history', '历史', history.length],
            ['favorites', '收藏', favorites.length],
          ] as const).map(([key, label, count]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="flex-1 py-3 text-sm font-semibold transition-all relative"
              style={{ color: tab === key ? 'var(--accent)' : 'var(--text-muted)' }}
            >
              {label}
              {count > 0 && (
                <span
                  className="ml-1.5 px-1.5 py-0.5 rounded-full text-xs"
                  style={{
                    background: tab === key ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                    color: tab === key ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                >
                  {count}
                </span>
              )}
              {tab === key && (
                <div
                  className="absolute bottom-0 left-1/4 right-1/4 h-0.5 rounded-full"
                  style={{ background: 'var(--accent)' }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {tab === 'history' && (
            <>
              {history.length === 0 ? (
                <Empty emoji="📝" title="暂无历史记录" sub="生成 Hook 后会自动保存在这里" />
              ) : (
                history.map((record) => (
                  <div
                    key={record.id}
                    onClick={() => onSelect(record)}
                    className="group relative p-4 rounded-xl border cursor-pointer transition-all duration-150"
                    style={{
                      background: 'var(--bg-surface)',
                      borderColor: 'var(--border-light)',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-light)'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    <p className="text-sm font-semibold line-clamp-2 pr-12" style={{ color: 'var(--text-primary)' }}>
                      {record.topic}
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <span>{PLATFORMS[record.platform]?.emoji} {PLATFORMS[record.platform]?.name}</span>
                      <span>·</span>
                      <span>{CONTENT_TYPES[record.contentType]?.emoji} {CONTENT_TYPES[record.contentType]?.name}</span>
                      <span>·</span>
                      <span>{formatTime(record.createdAt)}</span>
                    </div>
                    <span
                      className="absolute top-4 right-4 text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      {record.hooks.length}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); removeFromHistory(record.id); }}
                      className="absolute bottom-3 right-3 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
              {history.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="w-full py-2.5 text-sm rounded-xl transition-colors hover:bg-red-50 hover:text-red-600"
                  style={{ color: 'var(--text-muted)' }}
                >
                  清空全部历史
                </button>
              )}
            </>
          )}

          {tab === 'favorites' && (
            <>
              {favorites.length === 0 ? (
                <Empty emoji="❤️" title="暂无收藏" sub="点击卡片上的 ❤️ 按钮收藏 Hook" />
              ) : (
                favorites.map((hook) => (
                  <FavoriteItem key={hook.id} hook={hook} onRemove={() => toggleFavorite(hook)} />
                ))
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

/* ─── Favorite Item ────────────────────────────────── */
function FavoriteItem({ hook, onRemove }: { hook: HookResult; onRemove: () => void }) {
  const addToast = useGenerationStore((s) => s.addToast);
  const styleInfo = STYLE_MAP[hook.style] || { label: hook.styleLabel, emoji: '🏷️', color: '#6c5ce7' };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hook.content);
    } catch { /* ignore */ }
    addToast('已复制到剪贴板', 'success');
  };

  return (
    <div
      onClick={handleCopy}
      className="group relative p-4 rounded-xl border cursor-pointer transition-all duration-150"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-light)' }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-light)'; }}
    >
      <p className="text-sm font-medium leading-relaxed pr-8" style={{ color: 'var(--text-primary)' }}>
        {hook.content}
      </p>
      <div className="flex items-center gap-2 mt-2.5">
        <span
          className="tag"
          style={{ background: `${styleInfo.color}14`, color: styleInfo.color }}
        >
          {styleInfo.emoji} {styleInfo.label}
        </span>
        <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
          ⭐ {hook.score.toFixed(1)}
        </span>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
        className="absolute top-3 right-3 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
        style={{ color: '#ef4444' }}
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
        </svg>
      </button>
    </div>
  );
}

/* ─── Empty State ─────────────────────────────────── */
function Empty({ emoji, title, sub }: { emoji: string; title: string; sub: string }) {
  return (
    <div className="text-center py-16">
      <p className="text-4xl mb-4">{emoji}</p>
      <p className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>{title}</p>
      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</p>
    </div>
  );
}
