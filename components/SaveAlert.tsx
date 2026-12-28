'use client';

import { useSyncExternalStore } from 'react';
import { getSaveProblem, subscribeSaveProblem } from '@/lib/save/store';

/** Shown whenever progress is not being saved, with why and what to do. */
export function SaveAlert() {
  const p = useSyncExternalStore(subscribeSaveProblem, getSaveProblem, () => null);
  if (!p) return null;
  return (
    <div role="alert" lang="vi" style={{ position: 'fixed', left: '50%', bottom: 56, transform: 'translateX(-50%)', zIndex: 2147483000, width: 'min(560px, calc(100vw - 24px))', padding: '12px 16px', borderRadius: 8, border: '1px solid #e0a458', background: '#1c1916', color: '#f1ebe0', fontSize: 14, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(0,0,0,.4)' }}>
      <strong style={{ display: 'block', color: '#f3cf9d' }}>{p.title}</strong>
      <span style={{ display: 'block' }}><b>Nguyên nhân:</b> {p.cause}</span>
      <span style={{ display: 'block' }}><b>Cách sửa:</b> {p.fix}</span>
    </div>
  );
}
