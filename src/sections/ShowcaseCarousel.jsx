import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { work } from '../content/site.js';
import { goBack, projectHref } from '../lib/projectRoute.js';
import { gsap, duration } from '../lib/motion.js';
import { offsetOf } from '../lib/arc.js';
import { shotImg } from '../lib/shots.js';
import './ShowcaseCarousel.css';

/*
 * Overzicht van de projecten als 3D-carrousel als ring.
 * Eén getal, `pos`, bepaalt waar elke kaart staat; slepen, pijltjes, toetsen en een klik op een zijkaart
 * verschuiven alleen dat getal. Elke kaart krijgt daaruit enkel transform en opacity.
 * Klik op de voorste kaart opent het project (ProjectsPage doet de overgang).
 */

const mod = (a, n) => ((a % n) + n) % n;

/* ring: waar een kaart staat op afstand a van voren (in halve stappen), naar het voorbeeld van een draaimolen */
const PATH = {
  x: [0, 0.56, 1.02, 1.36, 1.62, 1.78],
  z: [0, -0.28, -0.62, -1.0, -1.35, -1.6],
  turn: [0, 34, 56, 72, 82, 88],
  fade: [1, 1, 1, 0.97, 0.85, 0]
};
/* vloeiende lijn door de punten (Catmull-Rom), zodat de beweging geen knikken heeft */
function along(points, a) {
  const u = Math.max(0, Math.min(points.length - 1, a * 2));
  const i = Math.min(points.length - 2, Math.floor(u));
  const t = u - i;
  const p0 = points[Math.max(0, i - 1)];
  const p1 = points[i];
  const p2 = points[i + 1];
  const p3 = points[Math.min(points.length - 1, i + 2)];
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
}

const MODES = {
  // kaarten op een ring: de buren draaien weg en schuiven naar achter
  ring: {
    loop: true,
    place(d, w) {
      const a = Math.abs(d);
      const s = d < 0 ? -1 : 1;
      return {
        x: s * along(PATH.x, a) * w,
        z: along(PATH.z, a) * w,
        ry: -s * along(PATH.turn, a),
        scale: 1,
        o: Math.max(0, Math.min(1, along(PATH.fade, a)))
      };
    }
  }
};

export default function ShowcaseCarousel({ ref, mode = 'ring', dim, detail, reduced, initialId: firstId }) {
  const [initialId] = useState(firstId);
  const cfg = MODES[mode];
  const n = work.items.length;
  const N = n;
  const slotItems = work.items;
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const slots = useRef([]);
  const startIndex = Math.max(0, work.items.findIndex(p => p.id === initialId));
  const s = useRef({ pos: startIndex, target: startIndex, raf: 0, w: 300, index: startIndex, moved: false, quiet: false });
  const [index, setIndex] = useState(startIndex);

  const render = useCallback(() => {
    const st = s.current;
    slots.current.forEach((el, i) => {
      if (!el) return;
      const d = cfg.loop ? offsetOf(i, st.pos, N) : i - st.pos; // elke kaart neemt de korte weg rond
      const p = cfg.place(d, st.w, st);
      el.style.transform = `translate(-50%, -50%) translate3d(${p.x.toFixed(1)}px,0,${p.z.toFixed(1)}px) rotateY(${p.ry.toFixed(2)}deg) scale(${p.scale.toFixed(3)})`;
      el.style.opacity = p.o.toFixed(3);
      el.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      el.style.visibility = p.o < 0.01 ? 'hidden' : 'visible';
    });
    const i = cfg.loop ? mod(Math.round(st.pos), n) : Math.max(0, Math.min(n - 1, Math.round(st.pos)));
    if (i !== st.index) {
      st.index = i;
      setIndex(i);
    }
  }, [cfg, n, N]);

  const tick = useCallback(() => {
    const st = s.current;
    const d = st.target - st.pos;
    if (reduced || Math.abs(d) < 0.001) {
      st.pos = st.target;
      st.raf = 0;
    } else {
      st.pos += d * 0.09; // snel weg, lang uitbollen: zoals een zware draaimolen die tot stilstand komt
      st.raf = requestAnimationFrame(tick);
    }
    render();
  }, [reduced, render]);

  const kick = useCallback(() => {
    if (!s.current.raf) s.current.raf = requestAnimationFrame(tick);
  }, [tick]);

  const clampT = useCallback(t => (cfg.loop ? t : Math.max(0, Math.min(n - 1, t))), [cfg, n]);

  /* naar kaart i, langs de kortste weg */
  const goTo = useCallback(
    i => {
      const st = s.current;
      const base = Math.round(st.target);
      let d = cfg.loop ? mod(i - base, n) : i - base;
      if (cfg.loop && d > n / 2) d -= n;
      st.target = clampT(base + d);
      kick();
    },
    [cfg, n, clampT, kick]
  );
  /* naar een bepaalde kaart op het scherm (bij de boog zijn er kopieën: neem net deze) */
  const goToSlot = useCallback(
    i => {
      const st = s.current;
      const base = Math.round(st.target);
      st.target = clampT(base + Math.round(cfg.loop ? offsetOf(i, base, N) : i - base));
      kick();
    },
    [cfg, N, clampT, kick]
  );
  const step = useCallback(dir => {
    const st = s.current;
    st.target = clampT(Math.round(st.target) + dir);
    kick();
  }, [clampT, kick]);

  const align = useCallback(
    id => {
      const k = Math.max(0, work.items.findIndex(p => p.id === id));
      const st = s.current;
      st.pos = st.target = cfg.loop ? k + n * Math.round((st.pos - k) / n) : k;
      render();
    },
    [cfg, n, render]
  );
  const focusCard = useCallback(card => {
    s.current.quiet = true;
    card.focus({ preventScroll: true });
    s.current.quiet = false;
  }, []);
  useImperativeHandle(ref, () => ({ align, focusCard }), [align, focusCard]);

  /* kaartbreedte volgt de ruimte: op gsm dezelfde carrousel, kleiner */
  useLayoutEffect(() => {
    const fit = () => {
      const W = stageRef.current.clientWidth;
      const H = stageRef.current.clientHeight;
      const st = s.current;
      st.W = W;
      st.H = H;
      // ook de hoogte telt: beeld (16:10) plus naamregel moet ruim in het podium passen, zodat er lucht blijft
      const w = Math.min(W * 0.4, 460, (H * 0.72 - 40) * 1.6);
      st.w = Math.max(W < 600 ? W * 0.62 : 200, w);
      st.dragUnit = st.w * 1.1;
      rootRef.current.style.setProperty('--card-w', `${s.current.w}px`);
      render();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(stageRef.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.current.raf);
    };
  }, [mode, render]);

  /* binnenkomen: de kaarten komen omhoog, de rest volgt */
  useLayoutEffect(() => {
    if (reduced || initialId) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.showcase__card', { y: '2em', opacity: 0, duration: duration.slow * 1.4, stagger: 0.05, delay: 0.5 });
      gsap.from('[data-showcase-fade]', { opacity: 0, y: '1em', duration: duration.slow, delay: 0.7 });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced, initialId]);

  /* een project staat open: kaarten, balk en voet wijken (de aangeklikte is het vliegende beeld geworden) */
  const firstDim = useRef(true);
  useLayoutEffect(() => {
    const els = rootRef.current.querySelectorAll('.showcase__card:not([data-flipping]), [data-showcase-fade]');
    if (firstDim.current) {
      firstDim.current = false;
      if (dim) gsap.set(els, { opacity: 0 });
      return;
    }
    gsap.to(els, { opacity: dim ? 0 : 1, duration: reduced ? 0 : duration.slow, overwrite: 'auto' });
  }, [dim, reduced]);

  /* slepen (muis en aanraken): de ring volgt de vinger, loslaten rolt uit naar de dichtstbijzijnde kaart */
  useEffect(() => {
    const stage = stageRef.current;
    const st = s.current;
    let drag = null;
    const down = e => {
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, start: st.target, last: e.clientX, t: performance.now(), v: 0, on: false };
      st.moved = false;
    };
    const move = e => {
      if (!drag) return;
      const along = e.clientX;
      const dx = e.clientX - drag.x;
      const across = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dx) < 5) return;
        if (e.pointerType !== 'mouse' && Math.abs(across) > Math.abs(dx)) {
          drag = null;
          return;
        }
        drag.on = true;
        st.moved = true;
        stage.setPointerCapture(e.pointerId);
        stage.classList.add('is-dragging');
      }
      const now = performance.now();
      drag.v = (along - drag.last) / Math.max(1, now - drag.t);
      drag.last = along;
      drag.t = now;
      st.target = clampT(drag.start - dx / st.dragUnit);
      st.pos = st.target; // tijdens het slepen direct volgen
      render();
    };
    const up = () => {
      if (!drag) return;
      if (drag.on) {
        stage.classList.remove('is-dragging');
        // één veeg = één kaart verder; geen doorrollen op snelheid, dat gaf soms twee kaarten.
        // Wie bewust ver sleept, gaat zoveel kaarten verder als gesleept.
        const moved = st.target - drag.start;
        const quick = Math.abs(drag.v) > 0.3;
        const steps = Math.abs(moved) >= 0.12 || quick ? Math.max(1, Math.round(Math.abs(moved))) : 0;
        const dir = Math.sign(moved) || -Math.sign(drag.v);
        st.target = clampT(Math.round(drag.start) + dir * steps);
        kick();
      }
      drag = null;
    };
    const wheel = e => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      e.preventDefault();
      if (Math.abs(d) < 4 || st.wheelLock) return;
      // één kaart per zwiep van het wieltje of de trackpad
      st.wheelLock = true;
      setTimeout(() => (st.wheelLock = false), 450);
      step(d > 0 ? 1 : -1);
    };
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', wheel, { passive: false });
    return () => {
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', up);
      stage.removeEventListener('wheel', wheel);
    };
  }, [cfg, clampT, kick, render, step]);

  /* klik: voorste kaart opent het project (de link doet zijn werk), een zijkaart draait naar voren */
  const onCardClick = (e, i) => {
    if (s.current.moved) {
      e.preventDefault();
      s.current.moved = false;
      return;
    }
    if (i % n !== s.current.index || Math.abs(s.current.target - s.current.pos) > 0.05) {
      e.preventDefault();
      goToSlot(i);
    }
  };

  const onFocus = (e, i) => {
    if (s.current.quiet || !e.target.matches(':focus-visible')) return;
    goToSlot(i);
  };

  const onKeyDown = e => {
    if (detail) return;
    if (e.key === 'Escape') goBack('/');
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else return;
    e.preventDefault();
  };

  useEffect(() => {
    if (!initialId) rootRef.current.focus({ preventScroll: true });
  }, [initialId]);

  const pad = v => String(v).padStart(2, '0');
  const current = work.items[index];

  return (
    <div
      ref={rootRef}
      className={`showcase showcase--3d showcase--${mode}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="showcase-title"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      inert={detail || undefined}
      data-lenis-prevent
    >
      <div className="showcase__bar container" data-showcase-fade>
        <a className="showcase__home" href="/" onClick={e => (e.preventDefault(), goBack('/'))}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          <span className="label">{work.home}</span>
        </a>
      </div>

      <div
        ref={stageRef}
        className="carousel3d"
        role="region"
        aria-roledescription="carrousel"
        aria-label={work.label}
      >
        <div className="carousel3d__center">
          {slotItems.map((p, i) => (
            <div key={i} ref={el => (slots.current[i] = el)} className="carousel3d__slot">
              <a
                className="showcase__card"
                href={projectHref(p.id)}
                data-id={p.id}
                // kopieën van de boog: alleen de eerste set zit in de tabvolgorde
                tabIndex={i < n ? undefined : -1}
                aria-hidden={i < n ? undefined : true}
                aria-current={i === mod(Math.round(s.current.pos), N) || undefined}
                onClick={e => onCardClick(e, i)}
                onFocus={e => onFocus(e, i)}
                draggable="false"
              >
                <span className="showcase__media">
                  <img
                    {...shotImg(p.id, p.shots[0])}
                    sizes="(min-width: 600px) 460px, 62vw"
                    alt=""
                    width="1920"
                    height="1200"
                    decoding="async"
                    draggable="false"
                  />
                </span>
                <span className="showcase__meta">
                  <span className="showcase__title">{p.title}</span>
                  <span className="showcase__kind label">{p.kind}</span>
                </span>
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="showcase__foot container" data-showcase-fade>
        <div className="carousel3d__now">
          <h1 id="showcase-title" className="showcase__name label">
            {work.label}
          </h1>
          <p className="carousel3d__current" aria-live="polite">
            <span className="showcase__count label">
              {pad(index + 1)} / {pad(n)}
            </span>
            <span className="carousel3d__title">{current.title}</span>
          </p>
        </div>
        <div className="project__arrows">
          <button type="button" onClick={() => step(-1)} disabled={!cfg.loop && index === 0} aria-label="Vorig project">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" onClick={() => step(1)} disabled={!cfg.loop && index === n - 1} aria-label="Volgend project">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
