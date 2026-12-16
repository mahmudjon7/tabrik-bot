import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { initTelegram, startRoute } from './legacy/lib/tg';

initTelegram();

// Yangi sayt (BlissDay) yoki eski tabriklar — CSS'lari aralashmasligi uchun alohida yuklanadi
async function pick(): Promise<{ default: ComponentType }> {
  const p = startRoute();
  const id = p.get('c');
  if (location.pathname === '/') {
    if (id) {
      const card = await fetch(`/api/cards/${encodeURIComponent(id)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (card?.kind !== 'invite') return import('./legacy/boot');
      history.replaceState(null, '', `/invite?c=${id}`);
    } else if (p.get('w') || p.get('my') || p.get('admin')) return import('./legacy/boot');
  }
  return import('./app/App');
}

pick().then(({ default: App }) => {
  createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
});
