'use client';

import { PLATFORMS } from '@/lib/types';
import type { Platform } from '@/lib/types';

interface Props {
  value: Platform;
  onChange: (p: Platform) => void;
}

export default function PlatformSelector({ value, onChange }: Props) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
        选择平台
      </label>
      <div className="grid grid-cols-5 gap-2">
        {(Object.entries(PLATFORMS) as [Platform, (typeof PLATFORMS)[Platform]][]).map(([key, info]) => {
          const active = value === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              className="flex flex-col items-center py-2.5 px-1 rounded-xl border-2 transition-all duration-150 text-sm"
              style={{
                borderColor: active ? 'var(--accent)' : 'var(--border-light)',
                background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                color: active ? 'var(--accent)' : 'var(--text-muted)',
                fontWeight: active ? 600 : 400,
              }}
            >
              <span className="text-lg mb-0.5">{info.emoji}</span>
              <span className="text-[11px] whitespace-nowrap">{info.name}</span>
            </button>
          );
        })}
      </div>
      <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
        {PLATFORMS[value]?.desc}
      </p>
    </div>
  );
}
