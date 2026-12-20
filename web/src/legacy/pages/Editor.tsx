import { useEffect, useMemo, useState } from 'react';
import { Fa, I } from '../components/Icon';
import { motion } from 'motion/react';
import { HOLIDAYS, KINDS, SCENES, TEXTS, WISH_CHIPS, themeBg, themeById, themesFor, type Kind, type Theme } from '../data/themes';
import { TRACKS, play, stop, isPlaying } from '../lib/music';
import { api, compressImage, type CardData } from '../lib/api';
import { haptic, myName, openLink } from '../lib/tg';
import { MapImage } from '@/components/map/MapImage';
import { isExactPlace } from '../lib/coords';
import { coordLink, currentLocation, isUrl, links, parseCoords } from '../lib/geo';
import { Deco } from '../components/Deco';
import { Viewer } from './Viewer';
import { Share } from './Share';

const STEPS = ['Ma\'lumotlar', 'Dizayn', 'Qo\'shimcha'];

function emptyData(kind: Kind, sub: string): CardData {
  const text = kind === 'wedding' ? TEXTS.wedding[0] : kind === 'holiday' ? (TEXTS.holiday[sub] || [''])[0] : TEXTS.birthday[0];
  return { sub, to: '', from: myName(), text, wishes: [], gift: '', music: '', scenes: SCENES[kind].map((s) => s.id), collect: kind === 'birthday', photos: [], age: undefined, groom: '', bride: '', date: '', venue: '', address: '', map: '', hosts: '' };
}

export function Editor({ kind, sub, editId, onDone }: { kind: Kind; sub: string; editId?: string; onDone: (id?: string) => void }) {
  const draftKey = `tabrik_draft_${kind}_${sub}`;
  const themes = useMemo(() => themesFor(kind, sub), [kind, sub]);
  const [step, setStep] = useState(0);
  const [data, setData] = useState<CardData>(() => {
    const saved = !editId && localStorage.getItem(draftKey);
    return saved ? { ...emptyData(kind, sub), ...JSON.parse(saved), photos: [] } : emptyData(kind, sub);
  });
  const [theme, setTheme] = useState<string>(themes[0].id);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!editId) return;
    api.card(editId).then((c) => { setData({ ...emptyData(c.kind, c.data.sub), ...c.data }); setTheme(c.theme); }).catch(() => setErr('Tabrik topilmadi'));
  }, [editId]);

  useEffect(() => {
    if (editId) return;
    const { photos: _p, ...rest } = data;
    localStorage.setItem(draftKey, JSON.stringify(rest));
  }, [data, draftKey, editId]);

  const set = <K extends keyof CardData>(k: K, v: CardData[K]) => setData((d) => ({ ...d, [k]: v }));

  const valid = kind === 'wedding' ? !!(data.groom?.trim() && data.bride?.trim() && data.date) : !!data.to.trim();
  const missing = kind === 'wedding' ? 'Kuyov, kelin ismlari va sanani kiriting' : 'Kimga atalganini yozing';

  const save = async () => {
    setSaving(true);
    setErr('');
    try {
      const r = await api.save({ id: editId, kind, theme, data });
      localStorage.removeItem(draftKey);
      haptic.ok();
      stop();
      setSavedId(r.id);
    } catch (e) {
      setErr('Saqlanmadi: ' + (e as Error).message);
    }
    setSaving(false);
  };

  if (savedId) return <Share id={savedId} kind={kind} collect={data.collect} onDone={() => onDone(savedId)} />;
  if (preview) return <Viewer card={{ kind, theme, data, wishList: [] }} preview onClose={() => setPreview(false)} />;

  const h = kind === 'holiday' ? HOLIDAYS[sub] : null;
  return (
    <div className="page editor">
      <header className="ed-head">
        <div className="ed-kind">{h ? h.title : KINDS[kind].title}</div>
        <div className="steps">
          {STEPS.map((s, k) => (
            <button key={s} className={`${k === step ? 'on' : ''}${k < step ? ' done' : ''}`} onClick={() => (k <= step || valid) && setStep(k)}>
              <b>{k < step ? <Fa icon={I.faCheck} /> : k + 1}</b>{s}
            </button>
          ))}
        </div>
      </header>

      <motion.div key={step} className="ed-body" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
        {step === 0 && <InfoStep kind={kind} sub={sub} data={data} set={set} />}
        {step === 1 && <DesignStep themes={themes} value={theme} onPick={(t) => { setTheme(t); haptic.select(); }} data={data} kind={kind} />}
        {step === 2 && <ExtraStep kind={kind} data={data} set={set} theme={themeById(theme)} />}
      </motion.div>

      {err && <div className="err">{err}</div>}
      <footer className="ed-foot">
        <button className="btn ghost" onClick={() => { if (!valid) return setErr(missing); stop(); setPreview(true); }}><Fa icon={I.faEye} /> Ko'rish</button>
        {step < 2 ? (
          <button className="btn primary" onClick={() => { if (!valid) { setErr(missing); haptic.bump(); return; } setErr(''); setStep(step + 1); }}>Davom etish →</button>
        ) : (
          <button className="btn primary" disabled={saving} onClick={() => valid ? save() : setErr(missing)}>{saving ? 'Saqlanmoqda…' : <><Fa icon={I.faStamp} /> Muhrlash</>}</button>
        )}
      </footer>
    </div>
  );
}

type SetFn = <K extends keyof CardData>(k: K, v: CardData[K]) => void;

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="field">
      <span className="lbl">{label}</span>
      {children}
      {hint && <span className="fhint">{hint}</span>}
    </label>
  );
}

// To'yxona joylashuvi: GPS, Yandex/Google'dan topish yoki havola qo'yish
function MapPicker({ data, set }: { data: CardData; set: SetFn }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [paste, setPaste] = useState(!!data.map && !parseCoords(data.map));
  const pt = parseCoords(data.map);
  const q = [data.venue, data.address].filter(Boolean).join(', ');
  const here = async () => {
    haptic.tap();
    setErr(''); setBusy(true);
    try { set('map', coordLink(await currentLocation())); haptic.ok(); setPaste(false); }
    catch (e) { setErr(e instanceof Error ? e.message : 'Joylashuvni aniqlab bo\'lmadi'); }
    finally { setBusy(false); }
  };
  const bad = !!data.map && !pt && !isExactPlace(data.map);
  return (
    <div className="field">
      <span className="lbl">To'yxona xaritada (ixtiyoriy)</span>
      {data.map ? (
        <div className="map-set">
          {pt && <div className="map-mini"><MapImage point={pt} height={170} /></div>}
          <div className="map-set-row">
            <span className={bad ? 'map-bad' : 'map-ok'}><Fa icon={bad ? I.faTriangleExclamation : I.faCircleCheck} /> {bad ? 'Bu havolada aniq joy yo\'q' : pt ? 'Joylashuv belgilandi' : 'Xarita havolasi qo\'shildi'}</span>
            <button type="button" className="link-btn" onClick={() => openLink(pt ? links.yandex(pt) : data.map!)}><Fa icon={I.faEye} /> Tekshirish</button>
            <button type="button" className="link-btn danger" onClick={() => { set('map', ''); setPaste(false); }}><Fa icon={I.faXmark} /> O'chirish</button>
          </div>
          <span className="fhint">Mehmonlar shu nuqtaga Yandex yoki Google xarita orqali yo'l topadi.</span>
        </div>
      ) : (
        <div className="map-pick">
          <button type="button" className="map-opt main" onClick={here} disabled={busy}>
            <Fa icon={busy ? I.faSpinner : I.faLocationCrosshairs} spin={busy} />
            <span><b>Hozir turgan joyim</b><small>To'yxonada bo'lsangiz, bir bosishda belgilanadi</small></span>
          </button>
          <div className="map-or">yoki xaritadan topib, havolasini qo'ying</div>
          <div className="row2">
            <button type="button" className="map-opt" onClick={() => openLink(q ? links.yandexSearch(q) : 'https://yandex.uz/maps/')}><Fa icon={I.faMapLocationDot} /><span><b>Yandex xarita</b></span></button>
            <button type="button" className="map-opt" onClick={() => openLink(q ? links.googleSearch(q) : 'https://www.google.com/maps')}><Fa icon={I.faMapLocationDot} /><span><b>Google xarita</b></span></button>
          </div>
          {!paste && <button type="button" className="link-btn" onClick={() => setPaste(true)}><Fa icon={I.faLink} /> Havolani qo'yish</button>}
        </div>
      )}
      {(paste || bad) && (
        <>
          <input value={data.map} onChange={(e) => set('map', e.target.value.trim())} onBlur={() => { if (pt && !isUrl(data.map)) set('map', coordLink(pt)); }} placeholder="https://yandex.uz/maps/... yoki 41.31, 69.24" />
          {!data.map && <span className="fhint">Xaritada joyni bosing → «Ulashish» → «Nusxalash», so'ng shu yerga qo'ying.</span>}
        </>
      )}
      {err && <span className="map-bad">{err}</span>}
    </div>
  );
}

function InfoStep({ kind, sub, data, set }: { kind: Kind; sub: string; data: CardData; set: SetFn }) {
  const pool = kind === 'wedding' ? TEXTS.wedding : kind === 'holiday' ? TEXTS.holiday[sub] || [] : TEXTS.birthday;
  const another = () => {
    haptic.tap();
    const i = pool.indexOf(data.text);
    set('text', pool[(i + 1) % pool.length]);
  };
  const chips = WISH_CHIPS[kind === 'holiday' ? 'holiday' : 'birthday'];
  const [custom, setCustom] = useState('');
  const toggle = (w: string) => {
    haptic.select();
    set('wishes', data.wishes.includes(w) ? data.wishes.filter((x) => x !== w) : data.wishes.length < 8 ? [...data.wishes, w] : data.wishes);
  };

  if (kind === 'wedding') {
    return (
      <div className="form">
        <div className="row2">
          <Field label="Kuyov"><input value={data.groom} onChange={(e) => set('groom', e.target.value)} placeholder="Jasur" maxLength={40} /></Field>
          <Field label="Kelin"><input value={data.bride} onChange={(e) => set('bride', e.target.value)} placeholder="Madina" maxLength={40} /></Field>
        </div>
        <Field label="Kim taklif qiladi" hint="Masalan: Karimovlar va Aliyevlar oilasi"><input value={data.hosts} onChange={(e) => set('hosts', e.target.value)} maxLength={120} /></Field>
        <Field label="Sana va vaqt"><input type="datetime-local" value={data.date} onChange={(e) => set('date', e.target.value)} /></Field>
        <Field label="To'yxona"><input value={data.venue} onChange={(e) => set('venue', e.target.value)} placeholder="«Oqsaroy» to'yxonasi" maxLength={120} /></Field>
        <Field label="Manzil"><input value={data.address} onChange={(e) => set('address', e.target.value)} placeholder="Andijon sh., Bobur shoh ko'chasi, 12" maxLength={200} /></Field>
        <MapPicker data={data} set={set} />
        <Field label="Taklif matni">
          <textarea rows={4} value={data.text} onChange={(e) => set('text', e.target.value)} maxLength={1200} />
          <button type="button" className="link-btn" onClick={another}><Fa icon={I.faRotate} /> Boshqa matn</button>
        </Field>
      </div>
    );
  }
  return (
    <div className="form">
      <div className="row2">
        <Field label="Kimga"><input value={data.to} onChange={(e) => set('to', e.target.value)} placeholder="Ismi" maxLength={60} /></Field>
        <Field label="Kimdan"><input value={data.from} onChange={(e) => set('from', e.target.value)} placeholder="Sizning ismingiz" maxLength={60} /></Field>
      </div>
      {kind === 'birthday' && (
        <Field label="Necha yosh bo'ldi" hint="Tortdagi shamlar shu raqamda bo'ladi">
          <input type="number" inputMode="numeric" min={1} max={120} value={data.age ?? ''} onChange={(e) => set('age', e.target.value ? Number(e.target.value) : undefined)} placeholder="25" />
        </Field>
      )}
      <Field label="Tabrik matni">
        <textarea rows={4} value={data.text} onChange={(e) => set('text', e.target.value)} maxLength={1200} />
        <button type="button" className="link-btn" onClick={another}><Fa icon={I.faRotate} /> Boshqa matn ({pool.length} ta tayyor)</button>
      </Field>
      <div className="field">
        <span className="lbl">Tilaklar <small>({data.wishes.length}/8) — har biri sharga joylanadi</small></span>
        <div className="chips">
          {[...chips, ...data.wishes.filter((w) => !chips.includes(w))].map((w) => (
            <button key={w} type="button" className={`chip${data.wishes.includes(w) ? ' on' : ''}`} onClick={() => toggle(w)}><Fa icon={data.wishes.includes(w) ? I.faCheck : I.faPlus} /> {w}</button>
          ))}
        </div>
        <div className="add-row">
          <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="O'z tilagingiz..." maxLength={60} />
          <button type="button" className="btn small" onClick={() => { if (custom.trim()) { toggle(custom.trim()); setCustom(''); } }}>+</button>
        </div>
      </div>
    </div>
  );
}

export function ThemeThumb({ t, active, onClick, label }: { t: Theme; active?: boolean; onClick?: () => void; label?: string }) {
  return (
    <button type="button" className={`thumb card-${t.card}${active ? ' on' : ''}`} onClick={onClick} style={{ background: themeBg(t, true), '--accent': t.accent, '--font': `'${t.font}', serif` } as React.CSSProperties}>
      <div className="thumb-deco"><Deco theme={t} /></div>
      <div className="thumb-card"><span>{label || 'Tabrik'}</span></div>
      <div className="thumb-name">{t.name}</div>
      {active && <div className="thumb-check"><Fa icon={I.faCheck} /></div>}
    </button>
  );
}

function DesignStep({ themes, value, onPick, data, kind }: { themes: Theme[]; value: string; onPick: (id: string) => void; data: CardData; kind: Kind }) {
  const label = kind === 'wedding' ? `${data.groom || 'Kuyov'} & ${data.bride || 'Kelin'}` : data.to || 'Tabrik';
  return (
    <div>
      <p className="muted">{themes.length} ta dizayn. Har birida o'z bezaklari, animatsiyasi va musiqasi bor.</p>
      <div className="thumbs">
        {themes.map((t) => <ThemeThumb key={t.id} t={t} active={t.id === value} onClick={() => onPick(t.id)} label={label} />)}
      </div>
    </div>
  );
}

function ExtraStep({ kind, data, set, theme }: { kind: Kind; data: CardData; set: SetFn; theme: Theme }) {
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const addPhotos = async (files: FileList | null) => {
    if (!files) return;
    setBusy(true);
    const out: string[] = [];
    for (const f of Array.from(files).slice(0, 8 - data.photos.length)) {
      try { out.push(await compressImage(f)); } catch { /* o'tkazib yuboramiz */ }
    }
    set('photos', [...data.photos, ...out]);
    setBusy(false);
  };
  const track = data.music || theme.music;
  const listen = (id: string) => {
    if (playing === id && isPlaying()) { stop(); setPlaying(null); return; }
    play(id); setPlaying(id);
  };
  useEffect(() => () => stop(), []);
  const toggleScene = (id: string) => {
    haptic.select();
    set('scenes', data.scenes.includes(id) ? data.scenes.filter((s) => s !== id) : [...data.scenes, id]);
  };
  return (
    <div className="form">
      <div className="field">
        <span className="lbl"><Fa icon={I.faImages} /> Rasmlar <small>({data.photos.length}/8)</small></span>
        <div className="photo-grid">
          {data.photos.map((p, i) => (
            <div key={i} className="ph"><img src={p} alt="" /><button onClick={() => set('photos', data.photos.filter((_, k) => k !== i))}><Fa icon={I.faXmark} /></button></div>
          ))}
          {data.photos.length < 8 && (
            <label className="ph add">{busy ? '…' : '+'}<input type="file" accept="image/*" multiple hidden onChange={(e) => addPhotos(e.target.files)} /></label>
          )}
        </div>
      </div>

      {kind !== 'wedding' && (
        <Field label="Sovg'a (qirib ochiladigan karta)" hint="Masalan: «Sizga 2 ta kino chiptasi! Shanba soat 19:00 da». Bo'sh qolsa, bu sahna ko'rinmaydi.">
          <textarea rows={2} value={data.gift} onChange={(e) => set('gift', e.target.value)} maxLength={300} placeholder="Sovg'angizni yozing…" />
        </Field>
      )}

      <div className="field">
        <span className="lbl"><Fa icon={I.faMusic} /> Musiqa</span>
        <div className="music-list">
          {[...Object.entries(TRACKS), ['none', { title: 'Musiqasiz' }] as const].map(([id, t]) => (
            <div key={id} className={`music-item${track === id ? ' on' : ''}`} onClick={() => { haptic.select(); set('music', id); }}>
              <span><Fa icon={track === id ? I.faCircleDot : I.faCircle} className={track === id ? 'on-dot' : 'off-dot'} /> {t.title}</span>
              {id !== 'none' && <button type="button" onClick={(e) => { e.stopPropagation(); listen(id); }}><Fa icon={playing === id ? I.faPause : I.faPlay} /></button>}
            </div>
          ))}
        </div>
      </div>

      <div className="field">
        <span className="lbl"><Fa icon={I.faFilm} /> Sahnalar</span>
        <div className="scene-toggles">
          {SCENES[kind].map((s) => {
            const off = (s.needs === 'photos' && !data.photos.length) || (s.needs === 'gift' && !data.gift);
            return (
              <button key={s.id} type="button" disabled={s.fixed || off} className={`chip${s.fixed || (data.scenes.includes(s.id) && !off) ? ' on' : ''}`} onClick={() => toggleScene(s.id)}>
                <Fa icon={s.icon} /> {s.title}
              </button>
            );
          })}
        </div>
      </div>

      {kind === 'birthday' && (
        <label className="switch-row">
          <div>
            <b><Fa icon={I.faUsers} /> Do'stlardan tilak yig'ish</b>
            <span>Saqlagandan keyin do'stlaringizga havola beriladi — ular tilak yozadi, hammasi sharlarga joylanadi</span>
          </div>
          <input type="checkbox" checked={data.collect} onChange={(e) => set('collect', e.target.checked)} />
        </label>
      )}

      <Field label="Ochilish vaqti (ixtiyoriy)" hint="Masalan, tun 00:00 — tabrik shu vaqtgacha qulflangan turadi">
        <input type="datetime-local" value={data.unlockAt ? toLocal(data.unlockAt) : ''} onChange={(e) => set('unlockAt', e.target.value ? new Date(e.target.value).getTime() : undefined)} />
      </Field>
    </div>
  );
}

function toLocal(ms: number) {
  const d = new Date(ms - new Date().getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
}
