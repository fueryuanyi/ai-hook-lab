'use client';

import { useState, useCallback } from 'react';
import { useGenerationStore } from '@/lib/store';
import PlatformSelector from '@/components/PlatformSelector';
import ContentTypeSelector from '@/components/ContentTypeSelector';
import HookCard from '@/components/HookCard';
import HookCardSkeleton from '@/components/HookCardSkeleton';
import HistorySidebar from '@/components/HistorySidebar';
import Toast from '@/components/Toast';
import type { HistoryRecord } from '@/lib/types';

export default function Home() {
  const {
    topic, platform, contentType, hooks, isLoading, error, errorCode,
    toasts, removeToast,
    setTopic, setPlatform, setContentType, generate, clearError, loadFromHistory,
  } = useGenerationStore();

  const [historyOpen, setHistoryOpen] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (topic.trim() && !isLoading) await generate();
    },
    [topic, isLoading, generate]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (topic.trim() && !isLoading) generate();
      }
    },
    [topic, isLoading, generate]
  );

  const handleHistorySelect = useCallback(
    (record: HistoryRecord) => {
      loadFromHistory(record);
      setHistoryOpen(false);
    },
    [loadFromHistory]
  );

  const handleCopyAll = useCallback(() => {
    if (hooks.length === 0) return;
    const text = hooks.map((h, i) => `${i + 1}. ${h.content}`).join('\n\n');
    navigator.clipboard.writeText(text).then(() => {
      useGenerationStore.getState().addToast('已复制全部 Hook 到剪贴板', 'success');
    }).catch(() => {});
  }, [hooks]);

  return (
    <div className="min-h-screen flex flex-col">

      {/* ═══ Header ═══════════════════════════════════════ */}
      <header
        className="sticky top-0 z-30 border-b"
        style={{ background: 'rgba(250,249,246,0.92)', borderColor: 'var(--border-light)', backdropFilter: 'blur(8px)' }}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
              style={{ background: 'var(--accent-gradient)', color: '#fff' }}
            >
              🔬
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                AlHook Lab
              </h1>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                AI 爆款 Hook 生成器
              </p>
            </div>
          </div>

          <button
            onClick={() => setHistoryOpen(true)}
            className="btn-secondary !p-2.5"
            title="历史记录"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </header>

      {/* ═══ Main ══════════════════════════════════════════ */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-5 sm:px-8 py-6 lg:py-10">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* ── Left: Input ───────────────────────────── */}
          <div className="lg:w-[360px] flex-shrink-0">
            <div className="card p-6 lg:sticky lg:top-24">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Topic */}
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                    输入主题
                  </label>
                  <textarea
                    value={topic}
                    onChange={(e) => { setTopic(e.target.value); clearError(); }}
                    onKeyDown={handleKeyDown}
                    placeholder="例如：职场沟通、减脂方法、拍照技巧…"
                    rows={3}
                    className="input-field resize-none"
                    maxLength={500}
                    autoFocus
                  />
                </div>

                {/* Platform */}
                <PlatformSelector value={platform} onChange={(p) => { setPlatform(p); clearError(); }} />

                {/* Content Type */}
                <ContentTypeSelector value={contentType} onChange={(c) => { setContentType(c); clearError(); }} />

                {/* Error */}
                {error && (
                  <div
                    className="p-4 text-sm rounded-xl animate-scale-in"
                    style={{ background: 'var(--danger-soft)', color: 'var(--danger)', border: '1px solid #fecaca' }}
                  >
                    <div className="flex items-start gap-2.5">
                      <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <p className="font-medium">{error}</p>
                        {errorCode === 'NO_API_KEY' && (
                          <p className="text-xs mt-1 opacity-80">
                            请在项目根目录创建 <code>.env.local</code>，设置 <code>DEEPSEEK_API_KEY=你的密钥</code>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Generate Button */}
                <button
                  type="submit"
                  disabled={isLoading || !topic.trim()}
                  className="w-full btn-primary"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      生成中…
                    </>
                  ) : (
                    <>
                      <span>✨</span>
                      生成 10 个 Hook
                    </>
                  )}
                </button>
              </form>

              {/* Tips */}
              <div
                className="mt-5 p-4 rounded-xl text-xs space-y-1"
                style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <p className="font-semibold text-sm mb-1.5">💡 小提示</p>
                <p>· 主题越具体，生成的 Hook 越精准</p>
                <p>· 不同平台适合不同风格的 Hook</p>
                <p>· 按 Enter 键可快速提交</p>
              </div>
            </div>
          </div>

          {/* ── Right: Results ─────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Loading */}
            {isLoading && (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-lg skeleton-shimmer" />
                  <div className="h-6 w-48 rounded skeleton-shimmer" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <HookCardSkeleton key={i} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* Results */}
            {!isLoading && hooks.length > 0 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                  <div>
                    <h2 className="text-2xl font-bold gradient-text">10 个爆款 Hook</h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                      点击卡片复制 · 评分越高点击欲越强
                    </p>
                  </div>
                  <button onClick={handleCopyAll} className="btn-secondary">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    复制全部
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {hooks.map((hook, index) => (
                    <div key={hook.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <HookCard hook={hook} index={index} />
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex justify-center">
                  <button onClick={generate} disabled={isLoading} className="btn-secondary">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    重新生成
                  </button>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && hooks.length === 0 && !error && (
              <div className="card p-12 lg:p-16 text-center">
                <div
                  className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6"
                  style={{ background: 'var(--accent-soft)' }}
                >
                  <span className="text-4xl">🎯</span>
                </div>
                <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                  输入主题，开始生成
                </h3>
                <p className="max-w-md mx-auto text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  输入你的内容主题，选择平台和内容类型，AI 将为你生成 10 个不同风格的爆款开头
                </p>

                <div className="mt-8 grid grid-cols-3 gap-4 max-w-md mx-auto">
                  {[
                    { emoji: '⚡', title: '快速生成', desc: '几秒内完成' },
                    { emoji: '🎨', title: '10 种风格', desc: '覆盖所有情绪' },
                    { emoji: '📊', title: '智能评分', desc: '点击欲评估' },
                  ].map((f) => (
                    <div key={f.title} className="p-4 rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
                      <p className="text-2xl mb-1">{f.emoji}</p>
                      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{f.title}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ═══ Footer ═══════════════════════════════════════ */}
      <footer className="border-t py-6" style={{ borderColor: 'var(--border-light)' }}>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 text-center">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            AlHook Lab · AI 驱动的爆款 Hook 生成器
          </p>
        </div>
      </footer>

      {/* ═══ History Sidebar ══════════════════════════════ */}
      <HistorySidebar
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleHistorySelect}
      />

      {/* ═══ Toast Container ══════════════════════════════ */}
      <div className="fixed top-20 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onDismiss={() => removeToast(t.id)} />
        ))}
      </div>
    </div>
  );
}
