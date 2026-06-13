# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

<!-- BEGIN:nextjs-agent-rules -->
This Next.js version has breaking changes — APIs, conventions, and file structure may differ from training data. Read `node_modules/next/dist/docs/` before writing code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Commands

```bash
npm run dev      # Start dev server on port 3000
npm run build    # Production build
npm run lint     # ESLint
```

## Architecture Overview

**Stack**: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Zustand + OpenAI SDK (pointing at DeepSeek)

This is a 100% client-side SPA — no database, no auth, no SSR data fetching. The only server-side code is a single API Route that proxies LLM calls so the API key never reaches the browser.

### Data Flow

```
Browser                    Server
───────                    ──────
page.tsx (client)
  ├─ Zustand store ──POST──→ /api/generate/route.ts
  │   (useGenerationStore)    ├─ Reads DEEPSEEK_API_KEY from process.env
  │                           ├─ Calls DeepSeek via OpenAI SDK (baseURL: api.deepseek.com)
  │                           └─ Returns 10 HookResult[]
  └─ localStorage (persisted via Zustand `persist` middleware)
       └─ key: "alhook-storage" → { history, favorites }
```

### Key Files

| File | Role |
|---|---|
| `src/lib/types.ts` | All shared types: `Platform`, `ContentType`, `HookStyle`, `HookResult`, `HistoryRecord`, `GenerateResponse`, plus lookup tables (`PLATFORMS`, `CONTENT_TYPES`, `HOOK_STYLES`, `STYLE_MAP`) |
| `src/lib/store.ts` | Zustand store. Holds topic/platform/contentType input, hooks results, loading/error state, favorites, history, and toast queue. Persisted to localStorage (history + favorites only). |
| `src/app/api/generate/route.ts` | **The only server code.** Validates env, builds a detailed system prompt with platform-specific style guides and 10 hook style definitions, calls `deepseek-chat` model with `response_format: json_object`, parses and validates the response. |
| `src/app/globals.css` | Design tokens (CSS custom properties), base styles, animation keyframes, utility classes (`.card`, `.btn-primary`, `.input-field`, `.tag`, `.gradient-text`). |
| `src/app/page.tsx` | Main page — left input panel + right results grid + empty state + loading skeletons + toast container. |
| `src/components/HookCard.tsx` | Single result card with inline SVG score ring, style tag, copy-on-click, favorite toggle, hover-reveal reason. |
| `src/components/HistorySidebar.tsx` | Slide-out panel with two tabs: history (past generations) and favorites (bookmarked hooks). |
| `src/components/PlatformSelector.tsx` | 5-button grid for platform selection (小红书/抖音/B站/YouTube/X). |
| `src/components/ContentTypeSelector.tsx` | Pill buttons for content type (视频/图文/产品广告/教程/观点帖). |

### Design System

Warm, clean, zero-transparency design. All visual tokens are CSS custom properties on `:root`:

- **Page bg**: `#faf9f6` (warm white)
- **Cards**: `#ffffff` with `#e8e5df` borders and subtle shadows
- **Accent**: `#6c5ce7 → #a855f7` purple gradient
- **Inputs**: `#f5f4f1` bg, purple focus ring with no outline

Prefer the utility classes (`.card`, `.card-interactive`, `.btn-primary`, `.btn-secondary`, `.input-field`, `.tag`) over inline styles. Use the CSS variable names for one-off colors rather than hardcoding hex values.

### API / LLM

- Uses the `openai` npm package pointed at `https://api.deepseek.com` (not OpenAI)
- Model: `deepseek-chat`
- API key env var: `DEEPSEEK_API_KEY` in `.env.local` (see `.env.example`)
- The route returns `{ success: true, hooks: [...] }` or `{ success: false, error: { code, message } }`
- Error codes: `NO_API_KEY`, `API_ERROR`, `TIMEOUT`, `CONTENT_BLOCKED`
- Prompt includes per-platform language guides (e.g. 小红书 uses "姐妹们", 抖音 is short and punchy) and definitions for all 10 hook styles

### State Management

Zustand with `persist` middleware. Partial persistence only saves `history` and `favorites` under localStorage key `"alhook-storage"`. The store uses `get()` in actions to read current state without subscribing. Toast auto-dismisses after 3 seconds.

### Troubleshooting

After renaming the project folder, delete `.next/` and restart the dev server — Turbopack caches the old path.
