import type { LatLon } from '@/legacy/lib/coords';

const T = 256;

/** Xarita rasmi: nuqta doim o'rtada. Kalitsiz, OpenStreetMap bo'laklaridan (yangi va eski sahifalarda bir xil). */
export function MapImage({ point, height = 200, zoom = 16 }: { point: LatLon; height?: number; zoom?: number }) {
  const n = 2 ** zoom;
  const rad = (point.lat * Math.PI) / 180;
  const x = ((point.lon + 180) / 360) * n;
  const y = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
  const tiles: { key: string; src: string; left: number; top: number }[] = [];
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      const tx = Math.floor(x) + dx;
      const ty = Math.floor(y) + dy;
      const left = Math.round((tx - x) * T);
      const top = Math.round((ty - y) * T);
      if (ty < 0 || ty >= n || top > height / 2 || top + T < -height / 2) continue;
      tiles.push({ key: `${tx}/${ty}`, src: `https://tile.openstreetmap.org/${zoom}/${(tx + n) % n}/${ty}.png`, left, top });
    }
  }
  return (
    <span role="img" aria-label="Xarita" data-point={`${point.lat},${point.lon}`} style={{ position: 'relative', display: 'block', width: '100%', height, overflow: 'hidden', background: '#e8e4dc' }}>
      {tiles.map((tile) => (
        <img key={tile.key} src={tile.src} alt="" draggable={false} style={{ position: 'absolute', left: `calc(50% + ${tile.left}px)`, top: `calc(50% + ${tile.top}px)`, width: T, height: T, maxWidth: 'none' }} />
      ))}
      <svg viewBox="0 0 32 44" width="40" height="55" aria-hidden="true" style={{ position: 'absolute', left: 'calc(50% - 20px)', top: 'calc(50% - 54px)', filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.45))' }}>
        <path d="M16 43C11 33 2 26 2 16a14 14 0 1 1 28 0c0 10-9 17-14 27z" fill="#E0242F" stroke="#fff" strokeWidth="2" />
        <circle cx="16" cy="16" r="5.5" fill="#fff" />
      </svg>
      <span style={{ position: 'absolute', right: 0, bottom: 0, padding: '1px 5px', background: 'rgba(255,255,255,.8)', color: '#333', font: '9px/1.4 sans-serif' }}>© OpenStreetMap</span>
    </span>
  );
}
