'use client';

import { useEffect, useState } from 'react';

interface ToastData {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

const colors = {
  success: { bg: '#d1fae5', border: '#a7f3d0', text: '#065f46' },
  error:   { bg: '#fee2e2', border: '#fecaca', text: '#991b1b' },
  info:    { bg: '#ede9fe', border: '#ddd6fe', text: '#5b21b6' },
};

export default function Toast({ toast, onDismiss }: { toast: ToastData; onDismiss: () => void }) {
  const [exiting, setExiting] = useState(false);
  const c = colors[toast.type];

  const dismiss = () => {
    setExiting(true);
    setTimeout(onDismiss, 200);
  };

  useEffect(() => {
    const t = setTimeout(dismiss, 2600);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      onClick={dismiss}
      role="alert"
      className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium cursor-pointer"
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        color: c.text,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        animation: `${exiting ? 'toastOut' : 'toastIn'} 0.2s ease-out`,
      }}
    >
      {toast.type === 'success' && (
        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      )}
      {toast.type === 'error' && (
        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
      <span>{toast.text}</span>
    </div>
  );
}
