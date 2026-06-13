import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Platform, ContentType, HookResult, HistoryRecord } from './types';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface GenerationState {
  // 当前输入
  topic: string;
  platform: Platform;
  contentType: ContentType;

  // 生成结果
  hooks: HookResult[];
  isLoading: boolean;
  error: string | null;
  errorCode: string | null;

  // 收藏
  favorites: HookResult[];

  // 历史记录
  history: HistoryRecord[];

  // Toast
  toasts: ToastMessage[];

  // ── Actions ──────────────────────────────────────────
  setTopic: (topic: string) => void;
  setPlatform: (platform: Platform) => void;
  setContentType: (contentType: ContentType) => void;

  generate: () => Promise<void>;
  clearError: () => void;

  // 收藏
  toggleFavorite: (hook: HookResult) => void;
  isFavorite: (hookId: string) => boolean;

  // 历史
  removeFromHistory: (id: string) => void;
  clearHistory: () => void;
  loadFromHistory: (record: HistoryRecord) => void;

  // Toast
  addToast: (text: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
}

let toastCounter = 0;

export const useGenerationStore = create<GenerationState>()(
  persist(
    (set, get) => ({
      // ── 初始状态 ────────────────────────────────────
      topic: '',
      platform: 'xiaohongshu',
      contentType: 'video',
      hooks: [],
      isLoading: false,
      error: null,
      errorCode: null,
      favorites: [],
      history: [],
      toasts: [],

      // ── Setters ─────────────────────────────────────
      setTopic: (topic) => set({ topic }),
      setPlatform: (platform) => set({ platform }),
      setContentType: (contentType) => set({ contentType }),

      // ── 生成 ────────────────────────────────────────
      generate: async () => {
        const { topic, platform, contentType } = get();

        if (!topic.trim()) {
          set({ error: '请输入主题', errorCode: 'VALIDATION' });
          return;
        }

        set({ isLoading: true, error: null, errorCode: null, hooks: [] });

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 60000);

        try {
          const response = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic: topic.trim(), platform, contentType }),
            signal: controller.signal,
          });

          clearTimeout(timeout);
          const data = await response.json();

          if (data.success && data.hooks?.length) {
            const hooks: HookResult[] = data.hooks.map((h: HookResult) => ({
              ...h,
              isFavorite: get().favorites.some((f) => f.id === h.id),
            }));

            set({ hooks });

            // 添加到历史记录
            const record: HistoryRecord = {
              id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
              topic: topic.trim(),
              platform,
              contentType,
              hooks,
              createdAt: Date.now(),
            };

            set((state) => ({
              history: [record, ...state.history].slice(0, 50),
            }));

            get().addToast('✨ 成功生成 10 个爆款 Hook！', 'success');
          } else {
            set({
              error: data.error?.message || '生成失败，请重试',
              errorCode: data.error?.code || 'API_ERROR',
            });
          }
        } catch (err: any) {
          clearTimeout(timeout);
          if (err.name === 'AbortError') {
            set({ error: '生成超时（60秒），请重试', errorCode: 'TIMEOUT' });
          } else {
            set({ error: '网络错误，请检查连接后重试', errorCode: 'NETWORK' });
          }
        } finally {
          set({ isLoading: false });
        }
      },

      clearError: () => set({ error: null, errorCode: null }),

      // ── 收藏 ────────────────────────────────────────
      toggleFavorite: (hook) => {
        set((state) => {
          const exists = state.favorites.some((f) => f.id === hook.id);
          if (exists) {
            get().addToast('已取消收藏', 'info');
            // Also update in hooks if present
            const updatedHooks = state.hooks.map((h) =>
              h.id === hook.id ? { ...h, isFavorite: false } : h
            );
            return {
              favorites: state.favorites.filter((f) => f.id !== hook.id),
              hooks: updatedHooks,
            };
          } else {
            get().addToast('❤️ 已收藏', 'success');
            const updatedHooks = state.hooks.map((h) =>
              h.id === hook.id ? { ...h, isFavorite: true } : h
            );
            return {
              favorites: [...state.favorites, { ...hook, isFavorite: true }],
              hooks: updatedHooks,
            };
          }
        });
      },

      isFavorite: (hookId) => get().favorites.some((f) => f.id === hookId),

      // ── 历史 ────────────────────────────────────────
      removeFromHistory: (id) => {
        set((state) => ({
          history: state.history.filter((r) => r.id !== id),
        }));
      },

      clearHistory: () => set({ history: [] }),

      loadFromHistory: (record) => {
        set({
          topic: record.topic,
          platform: record.platform,
          contentType: record.contentType,
          hooks: record.hooks.map((h) => ({
            ...h,
            isFavorite: get().favorites.some((f) => f.id === h.id),
          })),
          error: null,
          errorCode: null,
        });
      },

      // ── Toast ───────────────────────────────────────
      addToast: (text, type = 'info') => {
        const id = `toast-${++toastCounter}`;
        set((state) => ({
          toasts: [...state.toasts, { id, text, type }],
        }));
      },

      removeToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },
    }),
    {
      name: 'alhook-storage',
      partialize: (state) => ({
        history: state.history,
        favorites: state.favorites,
      }),
    }
  )
);
