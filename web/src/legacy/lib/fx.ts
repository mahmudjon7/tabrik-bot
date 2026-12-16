// Zarrachalar (qor, konfetti, gulbarglar...), portlashlar va mushakbozlik — bitta canvas'da.

const COLORS: Record<string, string[]> = {
  confetti: ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff7eb6', '#ffffff'],
  gold: ['#f6d77a', '#e8c36a', '#fff1b8', '#c9a24a'],
  hearts: ['#ff5c8a', '#ff8fab', '#ffffff', '#ffc2d1'],
  petals: ['#ffc2d1', '#ffb3c6', '#ffe5ec', '#ff8fab'],
  leaves: ['#e76f51', '#f4a261', '#e9c46a', '#bc6c25'],
  snow: ['#ffffff', '#e8f4ff'],
  stars: ['#ffffff', '#fff3c4', '#c7e9ff'],
  bubbles: ['rgba(255,255,255,.7)'],
};

type P = any;

export class FX {
  c: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  ambient: P[];
  bursts: P[];
  rockets: P[];
  kind: string | null;
  accent: string;
  w = 0;
  h = 0;
  last: number;
  raf: number;
  constructor(canvas: HTMLCanvasElement) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.ambient = [];
    this.bursts = [];
    this.rockets = [];
    this.kind = null;
    this.accent = '#ffd166';
    this.resize = this.resize.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();
    this.last = performance.now();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = this.c.getBoundingClientRect();
    this.w = r.width || innerWidth;
    this.h = r.height || innerHeight;
    this.c.width = this.w * dpr;
    this.c.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setAmbient(kind: string, accent?: string) {
    this.kind = kind;
    if (accent) this.accent = accent;
    const n = ({ snow: 70, stars: 60, confetti: 28, gold: 36, hearts: 18, petals: 22, leaves: 16, bubbles: 18 } as Record<string, number>)[kind] || 0;
    this.ambient = Array.from({ length: n }, () => this.spawn(kind, true));
  }

  spawn(kind: string | null, anywhere: boolean): P {
    const pal = COLORS[kind || ''] || COLORS.confetti;
    const p: P = {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : -20,
      s: 0, vx: 0, vy: 0, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.08,
      color: pal[(Math.random() * pal.length) | 0], phase: Math.random() * 6.28,
    };
    switch (kind) {
      case 'snow': p.s = 1.5 + Math.random() * 3; p.vy = 0.3 + Math.random() * 0.8; break;
      case 'stars': p.s = 0.6 + Math.random() * 1.8; p.vy = 0; break;
      case 'bubbles': p.s = 4 + Math.random() * 10; p.vy = -(0.2 + Math.random() * 0.5); if (!anywhere) p.y = this.h + 20; break;
      default: p.s = 4 + Math.random() * 6; p.vy = 0.5 + Math.random() * 1.1;
    }
    return p;
  }

  // Konfetti portlashi (x,y nuqtadan)
  burst(x = this.w / 2, y = this.h / 2, n = 120, palette?: string[]) {
    const pal = palette || COLORS.confetti;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 3 + Math.random() * 9;
      this.bursts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, s: 4 + Math.random() * 5,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 1, decay: 0.006 + Math.random() * 0.008,
        color: pal[(Math.random() * pal.length) | 0], shape: Math.random() < 0.5 ? 'rect' : 'circle', g: 0.18,
      });
    }
  }

  // Ikki tomondan konfetti "to'pi"
  cannons() {
    const shoot = (x: number, dir: number) => {
      for (let i = 0; i < 90; i++) {
        const a = -Math.PI / 2 + dir * (0.25 + Math.random() * 0.55);
        const v = 9 + Math.random() * 10;
        this.bursts.push({
          x, y: this.h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 4 + Math.random() * 5,
          rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 1, decay: 0.005 + Math.random() * 0.006,
          color: COLORS.confetti[(Math.random() * 7) | 0], shape: 'rect', g: 0.2,
        });
      }
    };
    shoot(0, 1);
    shoot(this.w, -1);
  }

  firework(x?: number, y?: number) {
    const tx = x ?? this.w * (0.2 + Math.random() * 0.6);
    const ty = y ?? this.h * (0.15 + Math.random() * 0.3);
    this.rockets.push({ x: tx + (Math.random() - 0.5) * 40, y: this.h + 10, tx, ty, hue: (Math.random() * 360) | 0 });
  }

  explode(x: number, y: number, hue: number) {
    const n = 70 + ((Math.random() * 40) | 0);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const v = 2 + Math.random() * 3.5;
      this.bursts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 2, rot: 0, vr: 0, life: 1, decay: 0.012 + Math.random() * 0.01,
        color: `hsl(${hue + ((Math.random() * 40) | 0)},100%,65%)`, shape: 'spark', g: 0.04,
      });
    }
  }

  loop(now: number) {
    const dt = Math.min(3, (now - this.last) / 16.7);
    this.last = now;
    const { ctx } = this;
    ctx.clearRect(0, 0, this.w, this.h);

    for (const p of this.ambient) {
      p.phase += 0.02 * dt;
      p.rot += p.vr * dt;
      if (this.kind === 'stars') {
        const a = 0.35 + 0.65 * Math.abs(Math.sin(p.phase));
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.28); ctx.fill();
        continue;
      }
      p.x += (Math.sin(p.phase) * 0.6 + p.vx) * dt;
      p.y += p.vy * dt;
      if (p.y > this.h + 30 || p.y < -40) Object.assign(p, this.spawn(this.kind, false));
      ctx.globalAlpha = this.kind === 'bubbles' ? 0.5 : 0.9;
      this.drawShape(p, this.kind);
    }

    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.y -= 9 * dt;
      r.x += (r.tx - r.x) * 0.04;
      ctx.globalAlpha = 1;
      ctx.fillStyle = `hsl(${r.hue},100%,75%)`;
      ctx.beginPath(); ctx.arc(r.x, r.y, 2.5, 0, 6.28); ctx.fill();
      if (r.y <= r.ty) { this.explode(r.x, r.y, r.hue); this.rockets.splice(i, 1); }
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const p = this.bursts[i];
      p.vx *= 0.985; p.vy = p.vy * 0.985 + p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0 || p.y > this.h + 40) { this.bursts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, p.life * 1.5);
      if (p.shape === 'spark') {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * p.life + 0.5, 0, 6.28); ctx.fill();
      } else this.drawShape(p, p.shape === 'circle' ? 'dot' : 'confetti');
    }
    ctx.globalAlpha = 1;
    this.raf = requestAnimationFrame(this.loop);
  }

  drawShape(p: P, kind: string | null) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    switch (kind) {
      case 'snow': case 'dot':
        ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.28); ctx.fill(); break;
      case 'bubbles':
        ctx.strokeStyle = p.color; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.28); ctx.stroke(); break;
      case 'hearts': {
        const s = p.s / 6;
        ctx.scale(s, s);
        ctx.beginPath();
        ctx.moveTo(0, 3); ctx.bezierCurveTo(-6, -2, -3, -8, 0, -4); ctx.bezierCurveTo(3, -8, 6, -2, 0, 3);
        ctx.fill(); break;
      }
      case 'petals': case 'leaves':
        ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 6.28); ctx.fill(); break;
      case 'gold':
        ctx.beginPath();
        for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.rect(-p.s * 0.12, -p.s * 0.7, p.s * 0.24, p.s * 1.4); }
        ctx.fill(); break;
      default:
        ctx.fillRect(-p.s / 2, -p.s * 0.3, p.s, p.s * 0.6 * (0.4 + Math.abs(Math.sin(p.phase || p.rot))));
    }
    ctx.restore();
  }

  clear() { this.bursts = []; this.rockets = []; }
  destroy() { cancelAnimationFrame(this.raf); window.removeEventListener('resize', this.resize); }
}
