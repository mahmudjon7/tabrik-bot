import { useEffect, useMemo, useState } from 'react';
import './globals.css';
import { Customizer } from '@/components/create/Customizer';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { tg } from '@/legacy/lib/tg';
import { fetchInvite, InviteIdContext, InviteMineContext, markOpened } from '@/lib/server';
import { encodeInvitation } from '@/lib/share';
import { getTemplate } from '@/lib/templatesData';
import { navigate, SearchOverride, useCanGoBack, useLocation } from '@/shims/router';
import InvitePage, { InviteLoading } from './invite/page';
import NotFound from './not-found';
import HomePage from './page';
import StartPage from './start/page';
import TemplatesPage from './templates/page';

const DEFAULT_TITLE = 'BlissDay — Raqamli Taklifnomalar Platformasi';

export default function App() {
  const loc = useLocation();
  const back = useCanGoBack();

  // Telegram ichida «orqaga» tugmasi
  useEffect(() => {
    const bb = tg?.BackButton;
    if (!bb) return;
    if (back) bb.show(); else bb.hide();
    const onBack = () => history.back();
    bb.onClick(onBack);
    return () => bb.offClick(onBack);
  }, [back]);

  return <LanguageProvider><Page loc={loc} /></LanguageProvider>;
}

function Page({ loc }: { loc: string }) {
  const [rawPath, query] = loc.split('?');
  const path = rawPath.replace(/\/+$/, '') || '/';
  const template = path.startsWith('/create/') ? getTemplate(path.slice(8)) : undefined;
  const cardId = path === '/invite' ? new URLSearchParams(query).get('c') : null;

  useEffect(() => {
    if (path === '/create') navigate('/templates', true);
    document.title = path === '/templates' ? '44 tekin shablon · BlissDay'
      : path === '/invite' ? 'Taklifnoma · BlissDay'
      : template ? `${template.name} — taklifnoma · BlissDay`
      : DEFAULT_TITLE;
  }, [path, template]);

  // Kirishda avval «nima uchun?» va «kimga?» so'raladi; eski bosh sahifa /about da
  if (path === '/') return <StartPage />;
  if (path === '/about') return <HomePage />;
  if (path === '/templates' || path === '/create') return <TemplatesPage />;
  if (path === '/invite') return cardId ? <ServerInvitePage key={cardId} id={cardId} /> : <InvitePage />;
  if (template) return <Customizer key={template.id} template={template} />;
  return <NotFound />;
}

// Serverda saqlangan taklifnoma: ma'lumotni olib, o'zgarmagan GuestInviteShell'ga beramiz
function ServerInvitePage({ id }: { id: string }) {
  const [encoded, setEncoded] = useState<string | null>(null);
  const [mine, setMine] = useState(false);
  useEffect(() => {
    let alive = true;
    fetchInvite(id)
      .then((card) => {
        if (!alive) return;
        setMine(card.mine);
        setEncoded(card.data.invite ? encodeInvitation(card.theme, card.data.invite) : 'x');
        markOpened(id).catch(() => {});
      })
      .catch(() => { if (alive) setEncoded('x'); });
    return () => { alive = false; };
  }, [id]);
  const params = useMemo(() => new URLSearchParams({ d: encoded ?? '' }), [encoded]);

  if (encoded === null) return <InviteLoading />;
  return (
    <InviteIdContext.Provider value={id}>
      <InviteMineContext.Provider value={mine}>
        <SearchOverride.Provider value={params}><InvitePage /></SearchOverride.Provider>
      </InviteMineContext.Provider>
    </InviteIdContext.Provider>
  );
}
