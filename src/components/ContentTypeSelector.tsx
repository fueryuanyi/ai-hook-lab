'use client';

import { CONTENT_TYPES } from '@/lib/types';
import type { ContentType } from '@/lib/types';

interface Props {
  value: ContentType;
  onChange: (c: ContentType) => void;
}

export default function ContentTypeSelector({ value, onChange }: Props) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
        内容类型
      </label>
      <div className="flex flex-wrap gap-2">
        {(Object.entries(CONTENT_TYPES) as [ContentType, (typeof CONTENT_TYPES)[ContentType]][]).map(([key, info]) => {
          const active = value === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              className="flex items-center px-3.5 py-2 rounded-xl border-2 transition-all duration-150"
              style={{
                borderColor: active ? 'var(--accent)' : 'var(--border-light)',
                background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                color: active ? 'var(--accent)' : 'var(--text-muted)',
                fontWeight: active ? 600 : 400,
              }}
            >
              <span className="text-base mr-1.5">{info.emoji}</span>
              <span className="text-sm">{info.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
