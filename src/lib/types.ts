// ─── 平台 (5) ────────────────────────────────────────────
export type Platform = 'xiaohongshu' | 'douyin' | 'bilibili' | 'youtube' | 'x';

// ─── 内容类型 (5) ────────────────────────────────────────
export type ContentType = 'video' | 'image-text' | 'product-ad' | 'tutorial' | 'opinion';

// ─── 10 种爆款 Hook 风格 ─────────────────────────────────
export type HookStyle =
  | 'curiosity-gap'       // 好奇心缺口
  | 'counter-intuitive'   // 反常识
  | 'pain-point'          // 痛点直击
  | 'numbered-list'       // 数字清单
  | 'urgency'             // 紧迫感
  | 'story-opener'        // 故事开场
  | 'contrast'            // 对比冲突
  | 'identity'            // 身份认同
  | 'challenge'           // 挑战/反鸡汤
  | 'result-promise';     // 结果承诺

// ─── Hook 结果 ───────────────────────────────────────────
export interface HookResult {
  id: string;
  content: string;
  style: HookStyle;
  styleLabel: string;
  score: number;          // 1-10，支持小数
  reason: string;
  isFavorite: boolean;
}

// ─── 历史记录 ────────────────────────────────────────────
export interface HistoryRecord {
  id: string;
  topic: string;
  platform: Platform;
  contentType: ContentType;
  hooks: HookResult[];
  createdAt: number;
}

// ─── 生成请求 / 响应 ─────────────────────────────────────
export interface GenerateRequest {
  topic: string;
  platform: Platform;
  contentType: ContentType;
}

export interface GenerateResponse {
  success: boolean;
  hooks?: HookResult[];
  error?: {
    code: 'NO_API_KEY' | 'API_ERROR' | 'TIMEOUT' | 'CONTENT_BLOCKED';
    message: string;
  };
}

// ─── 平台信息 ────────────────────────────────────────────
export const PLATFORMS: Record<Platform, { name: string; emoji: string; desc: string }> = {
  xiaohongshu: { name: '小红书', emoji: '📕', desc: '生活化、真实感、实用价值' },
  douyin:       { name: '抖音',   emoji: '🎵', desc: '短平快、情绪爆点、悬念感' },
  bilibili:     { name: 'B 站',  emoji: '📺', desc: '干货感、年轻人语态、埋梗' },
  youtube:      { name: 'YouTube', emoji: '▶️', desc: '完播率、深度内容、结构化' },
  x:            { name: 'X',     emoji: '✖️', desc: '话题性、时效性、简洁有力' },
};

// ─── 内容类型信息 ─────────────────────────────────────────
export const CONTENT_TYPES: Record<ContentType, { name: string; emoji: string }> = {
  video:      { name: '视频',     emoji: '🎬' },
  'image-text': { name: '图文',   emoji: '🖼️' },
  'product-ad': { name: '产品广告', emoji: '🛒' },
  tutorial:   { name: '教程',     emoji: '📚' },
  opinion:    { name: '观点帖',   emoji: '💭' },
};

// ─── 风格标签完整信息 ────────────────────────────────────
export const HOOK_STYLES: { key: HookStyle; label: string; emoji: string; color: string }[] = [
  { key: 'curiosity-gap',     label: '好奇心缺口', emoji: '🔍', color: '#6366f1' },
  { key: 'counter-intuitive', label: '反常识',     emoji: '🤯', color: '#f43f5e' },
  { key: 'pain-point',        label: '痛点直击',   emoji: '🎯', color: '#f97316' },
  { key: 'numbered-list',     label: '数字清单',   emoji: '🔢', color: '#06b6d4' },
  { key: 'urgency',           label: '紧迫感',     emoji: '⏰', color: '#ef4444' },
  { key: 'story-opener',      label: '故事开场',   emoji: '📖', color: '#8b5cf6' },
  { key: 'contrast',          label: '对比冲突',   emoji: '⚔️', color: '#14b8a6' },
  { key: 'identity',          label: '身份认同',   emoji: '🤝', color: '#3b82f6' },
  { key: 'challenge',         label: '挑战反鸡汤', emoji: '🔥', color: '#e11d48' },
  { key: 'result-promise',    label: '结果承诺',   emoji: '🏆', color: '#10b981' },
];

// ─── 辅助查表 ────────────────────────────────────────────
export const STYLE_MAP = Object.fromEntries(
  HOOK_STYLES.map((s) => [s.key, s])
) as Record<HookStyle, (typeof HOOK_STYLES)[number]>;
