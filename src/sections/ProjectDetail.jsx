import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { work } from '../content/site.js';
import Button from '../components/ui/Button.jsx';
import { gsap, duration } from '../lib/motion.js';
import { shotImg, detailSizes } from '../lib/shots.js';
import './ProjectDetail.css';

/**
 * Eén project: beelden naast elkaar (slepen, swipen, pijltjes) met uitleg eronder.
 * `onBack` gaat terug naar het overzicht. Met `flip` vliegt het eerste beeld vanuit de kaart in
 * (dat doet ProjectsPage); dan animeert dit onderdeel alleen de rest.
 */
export default function ProjectDetail({ project, reduced, flip = false, onBack }) {
  const root = useRef(null);
  const track = useRef(null);
  const glide = useRef(0);
  const [index, setIndex] = useState(0);
  const count = project.shots.length;
  const titleId = `project-${project.id}-title`;

  /* binnenkomen: de beelden schuiven van rechts in, de tekst volgt */
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const q = gsap.utils.selector(root);
    const ctx = gsap.context(() => {
      // met flip vliegt het eerste beeld al vanuit de kaart binnen
      gsap.from(q(flip ? '.project__shot:not(:first-child)' : '.project__shot'), {
        xPercent: 40,
        opacity: 0,
        duration: duration.slow * 1.6,
        stagger: 0.07,
        delay: flip ? 0.35 : 0.45
      });
      gsap.from(q('[data-project-fade]'), { y: '1.5em', opacity: 0, duration: duration.slow, stagger: 0.06, delay: 0.6 });
    }, root);
    return () => ctx.revert();
  }, [reduced, flip]);

  // focus op de pagina zelf: schermlezers lezen de titel voor, en Tab gaat eerst naar "Alle projecten"
  useEffect(() => {
    root.current?.focus({ preventScroll: true });
  }, []);

  /* welk beeld staat vooraan: het eerste dat links in de rij begint (of het laatste aan het einde) */
  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const slides = [...el.children];
    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) {
      setIndex(slides.length - 1);
      return;
    }
    let best = 0;
    slides.forEach((s, i) => {
      if (Math.abs(s.offsetLeft - pad - el.scrollLeft) < Math.abs(slides[best].offsetLeft - pad - el.scrollLeft)) best = i;
    });
    setIndex(best);
  }, []);

  /* scrollposities van de beelden; aan het einde kunnen de laatste niet meer links uitlijnen, die vallen samen op het maximum */
  const stops = useCallback(() => {
    const el = track.current;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const max = el.scrollWidth - el.clientWidth;
    return [...el.children].map(c => Math.max(0, Math.min(max, c.offsetLeft - pad)));
  }, []);

  const scrollTo = useCallback(
    left => {
      const el = track.current;
      // tijdens het glijden geen snap, anders springt de browser er halverwege tussen
      el.classList.add('is-gliding');
      el.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
      clearTimeout(glide.current);
      const done = () => el.classList.remove('is-gliding');
      el.addEventListener('scrollend', done, { once: true });
      glide.current = setTimeout(done, 900);
    },
    [reduced]
  );

  /* `steps` beelden verder of terug vanaf `from`; telt vanaf de echte scrollpositie, zodat terug ook aan het einde werkt */
  const step = useCallback(
    (dir, steps = 1, from = track.current?.scrollLeft ?? 0) => {
      const list = stops();
      let at = from;
      for (let k = 0; k < steps; k++) {
        const next = dir > 0 ? list.find(t => t > at + 2) : [...list].reverse().find(t => t < at - 2);
        if (next === undefined) break;
        at = next;
      }
      scrollTo(at);
    },
    [stops, scrollTo]
  );

  useEffect(() => {
    const el = track.current;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [measure]);

  /* slepen met de muis voelt als swipen: het beeld volgt de muis, loslaten gaat netjes een beeld verder of terug */
  useEffect(() => {
    const el = track.current;
    let startX = 0;
    let startLeft = 0;
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastT = 0;
    let v = 0;
    const down = e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = lastX = e.clientX;
      lastT = performance.now();
      v = 0;
      startLeft = el.scrollLeft;
    };
    const move = e => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        el.classList.add('is-dragging');
        el.setPointerCapture(e.pointerId);
      }
      if (!moved) return;
      const now = performance.now();
      v = (e.clientX - lastX) / Math.max(1, now - lastT);
      lastX = e.clientX;
      lastT = now;
      el.scrollLeft = startLeft - dx;
    };
    const up = e => {
      if (!dragging) return;
      dragging = false;
      if (!moved) return;
      el.classList.remove('is-dragging');
      const dx = e.clientX - startX;
      const width = el.children[0]?.offsetWidth || el.clientWidth;
      // een korte of snelle veeg = één beeld; wie ver sleept, gaat zoveel beelden verder
      if (Math.abs(dx) < 30 && Math.abs(v) < 0.3) scrollTo(startLeft);
      else step(dx < 0 ? 1 : -1, Math.max(1, Math.round(Math.abs(dx) / width)), startLeft);
    };
    // na slepen geen klik op een beeld
    const click = e => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('click', click, true);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('click', click, true);
    };
  }, [step, scrollTo]);

  /* muiswiel: verticaal draaien schuift de beelden opzij, zolang de pagina zelf niet hoeft te scrollen */
  useEffect(() => {
    const el = track.current;
    const page = root.current;
    const onWheel = e => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (page.scrollHeight > page.clientHeight + 1) return;
      e.preventDefault();
      el.scrollBy({ left: e.deltaY, behavior: 'auto' });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const onKeyDown = e => {
    if (e.key === 'Escape') onBack();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else return;
    e.preventDefault();
  };

  const pad = n => String(n).padStart(2, '0');

  return (
    <div
      ref={root}
      className="project"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      data-lenis-prevent
    >
      <div className="project__bar container">
        <button type="button" className="project__back" onClick={onBack} data-project-fade-out>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          <span className="label">{work.back}</span>
        </button>
        <span className="project__crumb label" aria-hidden="true" data-project-fade-out>
          / {project.title}
        </span>
        {project.href && (
          <a
            className="project__live label"
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            data-project-fade-out
          >
            {new URL(project.href).hostname.replace(/^www\./, '')}
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
          </a>
        )}
      </div>

      <div
        ref={track}
        className="project__track"
        role="region"
        aria-roledescription="carrousel"
        aria-label={`Beelden van ${project.title}`}
      >
        {project.shots.map((s, i) => (
          <figure
            key={s.src}
            className={`project__shot project__shot--${s.device ?? 'desktop'}`}
            aria-roledescription="dia"
            aria-label={`${i + 1} van ${count}`}
          >
            <img
              {...shotImg(project.id, s)}
              sizes={detailSizes[s.device ?? 'desktop']}
              alt={s.alt}
              width={s.device === 'gsm' ? 780 : 1920}
              height={s.device === 'gsm' ? 1688 : 1200}
              loading={i < 3 ? 'eager' : 'lazy'}
              decoding="async"
              draggable="false"
            />
          </figure>
        ))}
      </div>

      <div className="project__info container">
        <div className="project__intro" data-project-fade>
          <h2 id={titleId} className="project__title display">
            {project.title}
          </h2>
          <p className="project__text">{project.text}</p>
          {/* de live site is het sterkste bewijs: daarom een echte hoofdknop bij de uitleg, niet achteraan */}
          {project.href && (
            <Button className="project__visit" href={project.href} target="_blank" rel="noopener noreferrer">
              {project.cta}
              <svg className="button__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M7 17L17 7M9 7h8v8" />
              </svg>
            </Button>
          )}
        </div>

        <dl className="project__facts" data-project-fade>
          <div>
            <dt className="label">{work.facts.kind}</dt>
            <dd>{project.kind}</dd>
          </div>
          <div>
            <dt className="label">{work.facts.tags}</dt>
            <dd>{project.tags.join(', ')}</dd>
          </div>
          {project.status && (
            <div>
              <dt className="label">{work.facts.status}</dt>
              <dd className="project__status">{project.status}</dd>
            </div>
          )}
        </dl>

        <div className="project__nav" data-project-fade>
          <p className="project__count label" aria-live="polite">
            {pad(index + 1)} / {pad(count)}
          </p>
          <div className="project__arrows">
            <button type="button" onClick={() => step(-1)} disabled={index === 0} aria-label="Vorig beeld">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" onClick={() => step(1)} disabled={index === count - 1} aria-label="Volgend beeld">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
