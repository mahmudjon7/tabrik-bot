import { useCallback, useEffect, useState } from 'react';
import { Fa, I } from './components/Icon';
import { Home } from './pages/Home';
import { Editor } from './pages/Editor';
import { MyCard, MyList, WishForm } from './pages/My';
import { Viewer } from './pages/Viewer';
import { Admin } from './pages/Admin';
import { api, type Card } from './lib/api';
import { startRoute, tg } from './lib/tg';
import type { Kind } from './data/themes';

type Route =
  | { name: 'home' }
  | { name: 'edit'; kind: Kind; sub: string; id?: string }
  | { name: 'my' }
  | { name: 'mycard'; id: string }
  | { name: 'view'; id: string }
  | { name: 'wish'; id: string }
  | { name: 'admin' };

function initial(): Route {
  const p = startRoute();
  if (p.get('c')) return { name: 'view', id: p.get('c')! };
  if (p.get('w')) return { name: 'wish', id: p.get('w')! };
  if (p.get('my')) return { name: 'mycard', id: p.get('my')! };
  if (p.get('admin')) return { name: 'admin' };
  return { name: 'home' };
}

export default function App() {
  const [stack, setStack] = useState<Route[]>(() => [initial()]);
  const route = stack[stack.length - 1];
  const push = (r: Route) => { setStack((s) => [...s, r]); scrollTo(0, 0); };
  const back = useCallback(() => setStack((s) => (s.length > 1 ? s.slice(0, -1) : [{ name: 'home' }])), []);
  const reset = (r: Route) => setStack([{ name: 'home' }, r]);
  const [admin, setAdmin] = useState(false);
  useEffect(() => { api.config().then((c) => setAdmin(!!c.admin)).catch(() => {}); }, []);

  // Telegram'ning «orqaga» tugmasi
  useEffect(() => {
    const bb = tg?.BackButton;
    if (!bb) return;
    const canBack = route.name !== 'home' && !(stack.length === 1 && (route.name === 'view' || route.name === 'wish'));
    if (canBack) bb.show(); else bb.hide();
    bb.onClick(back);
    return () => bb.offClick(back);
  }, [route, stack.length, back]);

  switch (route.name) {
    case 'home':
      return (
        <>
          <Home go={(kind, sub = '') => push({ name: 'edit', kind, sub })} />
          <nav className="bottom-nav">
            <button className="on"><Fa icon={I.faGift} /> Tabrik</button>
            <button onClick={() => push({ name: 'my' })}><Fa icon={I.faListUl} /> Mening tabriklarim</button>
            {admin && <button onClick={() => push({ name: 'admin' })}><Fa icon={I.faChartColumn} /> Admin</button>}
          </nav>
        </>
      );
    case 'edit':
      return <Editor key={route.id || route.kind + route.sub} kind={route.kind} sub={route.sub} editId={route.id} onDone={(id) => reset(id ? { name: 'mycard', id } : { name: 'my' })} />;
    case 'admin':
      return <Admin />;
    case 'my':
      return <MyList open={(id) => push({ name: 'mycard', id })} />;
    case 'mycard':
      return <MyCard key={route.id} id={route.id} back={back} edit={(c: Card) => push({ name: 'edit', kind: c.kind, sub: c.data.sub, id: c.id })} />;
    case 'wish':
      return <WishForm id={route.id} />;
    case 'view':
      return <PublicView id={route.id} />;
  }
}

function PublicView({ id }: { id: string }) {
  const [c, setC] = useState<Card | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { api.card(id).then(setC).catch(() => setErr(true)); }, [id]);
  if (err) return <div className="page center-page"><div className="big-ico"><Fa icon={I.faEnvelopeOpen} /></div><p>Bu tabrik topilmadi yoki o'chirilgan.</p><a className="btn primary" href="/">Bosh sahifa</a></div>;
  if (!c) return <div className="page"><div className="loader" /></div>;
  return <Viewer card={c} />;
}
