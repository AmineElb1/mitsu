import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { work } from '../content/site.js';
import { useRoute, goBack, projectsHref } from '../lib/projectRoute.js';
import { useScroll } from '../lib/SmoothScroll.jsx';
import { gsap, duration } from '../lib/motion.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import ProjectDetail from './ProjectDetail.jsx';
import ShowcaseCarousel from './ShowcaseCarousel.jsx';
import { shotImg } from '../lib/shots.js';
import './ProjectsPage.css';

const findProject = id => work.items.find(p => p.id === id) ?? null;
/* alles van de homepagina: onbereikbaar voor toetsenbord en schermlezer zolang de projectenpagina open is */
const OUTSIDE = '.skip-link, .header, #main, footer';
const SITE_TITLE = document.title;
const FLIP_EASE = 'power3.inOut';

/**
 * Projectenpagina (/projecten) boven de homepagina.
 * - Van en naar home: een vlak in diepblauw met de naam van de pagina schuift over het scherm (wipe).
 * - Binnen de pagina: de aangeklikte kaart groeit uit tot het eerste beeld van het project, en krimpt terug.
 */
export default function ProjectsPage() {
  const route = useRoute();
  const reduced = useReducedMotion();
  const { lenis } = useScroll();
  // via: hoe het huidige project binnenkwam ('wipe' of 'flip')
  const [view, setView] = useState({ open: false, id: null, via: null });
  const [dim, setDim] = useState(false); // kaarten in het overzicht verborgen terwijl een project open is
  const [wipeLabel, setWipeLabel] = useState('');
  const wipeRef = useRef(null);
  const ghostRef = useRef(null);
  const stripRef = useRef(null);
  const busy = useRef(false);
  const routeRef = useRef(route);
  const viewRef = useRef(view);
  const flipRef = useRef(null); // { card, from, done } voor het uitgroeien na de volgende render
  const lastCard = useRef(null);
  const focusAfter = useRef(null); // kaart die focus krijgt zodra het overzicht weer bruikbaar is
  routeRef.current = route;

  const show = useCallback(next => {
    viewRef.current = next;
    setView(next);
  }, []);

  const lockPage = useCallback(
    on => {
      document.documentElement.classList.toggle('has-project', on);
      document.querySelectorAll(OUTSIDE).forEach(el => (el.inert = on));
      if (on) lenis()?.stop();
      else lenis()?.start();
    },
    [lenis]
  );

  /* de zichtbare kaart van een project (de rij bestaat uit kopieën: neem die het dichtst bij het midden) */
  const cardFor = id => {
    const cards = [...document.querySelectorAll(`.showcase__card[data-id="${id}"]`)];
    const mid = window.innerWidth / 2;
    let best = null;
    let dist = Infinity;
    cards.forEach(c => {
      const r = c.getBoundingClientRect();
      if (r.right < 0 || r.left > window.innerWidth) return;
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < dist) {
        dist = d;
        best = c;
      }
    });
    return best;
  };

  const settle = useRef(null);
  const transition = useCallback(() => {
    const target = routeRef.current;
    const current = viewRef.current;
    const validId = target.id && findProject(target.id) ? target.id : null;
    const next = { open: target.open, id: target.open ? validId : null };
    if (busy.current || (next.open === current.open && next.id === current.id)) return;
    next.via = 'wipe';
    busy.current = true;
    const done = () => {
      busy.current = false;
      settle.current?.(); // intussen nog eens geklikt? dan meteen door naar de laatste keuze
    };

    /* --- binnen de pagina: kaart groeit uit of krimpt terug --- */
    if (next.open && current.open) {
      if (reduced) {
        if (current.id && !next.id) focusAfter.current = cardFor(current.id);
        setDim(Boolean(next.id));
        show(next);
        done();
        return;
      }
      if (next.id && !current.id) {
        const card = cardFor(next.id) ?? (stripRef.current?.align(next.id), cardFor(next.id));
        flipRef.current = card ? { card, from: card.querySelector('.showcase__media').getBoundingClientRect(), done } : null;
        lastCard.current = card;
        if (card) {
          next.via = 'flip';
          // de kaart zelf verdwijnt meteen: het vliegende beeld neemt haar plaats in
          gsap.set(card, { opacity: 0 });
        }
        setDim(true);
        show(next);
        if (!card) done();
        return;
      }
      // terug naar het overzicht (of naar een ander project: dan eerst terug)
      const leaving = current.id;
      const page = document.querySelector('.project');
      const track = page?.querySelector('.project__track');
      if (track) track.scrollLeft = 0;
      const shot = track?.children[0];
      let card = lastCard.current?.isConnected && lastCard.current.dataset.id === leaving ? lastCard.current : null;
      if (!card || card.getBoundingClientRect().right < 0 || card.getBoundingClientRect().left > window.innerWidth) {
        stripRef.current?.align(leaving);
        card = cardFor(leaving);
      }
      const finish = () => {
        gsap.set(ghostRef.current, { visibility: 'hidden' });
        if (card) {
          delete card.dataset.flipping;
          gsap.set(card, { opacity: 1 });
          focusAfter.current = card;
        }
        show({ open: true, id: null });
        setDim(false);
        done();
      };
      if (!shot || !card) {
        finish();
        return;
      }
      const r = shot.getBoundingClientRect();
      const c = card.querySelector('.showcase__media').getBoundingClientRect();
      placeGhost(ghostRef.current, r, shot.querySelector('img')?.currentSrc || shotImg(leaving, findProject(leaving).shots[0]).src);
      // deze kaart blijft weg tot het beeld erin geland is; de andere komen intussen terug
      card.dataset.flipping = '';
      gsap.set(card, { opacity: 0 });
      gsap.set(shot, { opacity: 0 });
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(page.querySelectorAll('[data-project-fade], [data-project-fade-out], .project__shot:not(:first-child)'), {
        opacity: 0,
        duration: duration.fast
      })
        .to(
          ghostRef.current,
          { x: c.left - r.left, y: c.top - r.top, scale: c.width / r.width, duration: 0.9, ease: FLIP_EASE },
          0
        )
        .add(() => setDim(false), 0.35);
      return;
    }

    /* --- van of naar home: wipe met de naam van de volgende pagina --- */
    setWipeLabel(next.open ? (next.id ? findProject(next.id).title : work.pageTitle) : work.home);
    const wipe = wipeRef.current;
    const label = wipe.querySelector('.wipe__label');
    const swap = () => {
      setDim(Boolean(next.id));
      show(next);
      lockPage(next.open);
    };
    const end = () => {
      gsap.set(wipe, { visibility: 'hidden' });
      if (!next.open) {
        // focus terug naar het project (of de knop) waarmee je de pagina opende
        const back = document.querySelector('#werk a[href="/projecten"]');
        back?.focus({ preventScroll: true });
      }
      done();
    };
    const tl = gsap.timeline({ onComplete: end });
    if (reduced) {
      // minder beweging: geen schuivend vlak, alleen een korte overgang in doorzichtigheid
      tl.set(wipe, { visibility: 'visible', yPercent: 0, opacity: 0 })
        .set(label, { opacity: 1, y: 0 })
        .to(wipe, { opacity: 1, duration: duration.fast })
        .add(swap)
        .to(wipe, { opacity: 0, duration: duration.fast, delay: 0.15 });
      return;
    }
    tl.set(wipe, { visibility: 'visible', opacity: 1 })
      .fromTo(wipe, { yPercent: 100 }, { yPercent: 0, duration: duration.slow * 1.3, ease: 'power3.inOut' })
      .fromTo(label, { opacity: 0, y: '1em' }, { opacity: 1, y: 0, duration: duration.base }, '-=0.25')
      .add(swap)
      .to(label, { opacity: 0, y: '-1em', duration: duration.base }, '+=0.25')
      .to(wipe, { yPercent: -100, duration: duration.slow * 1.3, ease: 'power3.inOut' }, '<0.05');
  }, [lockPage, reduced, show]);
  settle.current = transition;

  useEffect(() => {
    transition();
  }, [route, transition]);

  /* uitgroeien: na de render staat het project klaar, het eerste beeld vliegt vanuit de kaart naar zijn plek */
  useLayoutEffect(() => {
    const flip = flipRef.current;
    if (!flip || !view.id) return;
    flipRef.current = null;
    const shot = document.querySelector('.project .project__shot');
    if (!shot) {
      flip.done();
      return;
    }
    const r = shot.getBoundingClientRect();
    const f = flip.from;
    // het vliegende beeld is dat van de kaart: al geladen en gedecodeerd, dus geen leeg vlak tijdens de vlucht
    const cardImg = lastCard.current?.querySelector('img');
    placeGhost(ghostRef.current, r, cardImg?.currentSrc || shotImg(view.id, findProject(view.id).shots[0]).src);
    gsap.set(ghostRef.current, { x: f.left - r.left, y: f.top - r.top, scale: f.width / r.width });
    gsap.set(shot, { opacity: 0 });
    const shotImgEl = shot.querySelector('img');
    // het scherpere beeld van de projectpagina laadt intussen; pas wisselen als het klaar is (hooguit 1,5 s wachten)
    const ready = Promise.race([shotImgEl?.decode?.().catch(() => {}) ?? Promise.resolve(), new Promise(res => setTimeout(res, 1500))]);
    gsap
      .timeline({
        onComplete: () =>
          ready.then(() => {
            gsap.set(shot, { clearProps: 'opacity' });
            gsap.set(ghostRef.current, { visibility: 'hidden' });
            flip.done();
          })
      })
      .to(ghostRef.current, { x: 0, y: 0, scale: 1, duration: 1, ease: FLIP_EASE });
  }, [view.id]);

  /* terug in het overzicht: focus op de kaart van het project dat je sloot (pas nu, eerder was het overzicht nog inert) */
  useEffect(() => {
    if (view.id || !focusAfter.current) return;
    stripRef.current?.focusCard(focusAfter.current);
    focusAfter.current = null;
  }, [view.id]);

  /* tabtitel volgt de pagina */
  useEffect(() => {
    const p = findProject(view.id);
    document.title = view.open ? `${p ? p.title : work.pageTitle} · Mitsu` : SITE_TITLE;
  }, [view]);

  // bij het verlaten (hot reload, unmount) de site niet op slot laten
  useEffect(() => () => lockPage(false), [lockPage]);

  const project = findProject(view.id);

  return (
    <>
      {view.open && (
        <ShowcaseCarousel ref={stripRef} dim={dim} detail={Boolean(view.id)} reduced={reduced} initialId={view.id} />
      )}
      {project && (
        <ProjectDetail
          key={project.id}
          project={project}
          reduced={reduced}
          flip={view.via === 'flip'}
          onBack={() => goBack(projectsHref)}
        />
      )}
      <div ref={ghostRef} className="showcase-ghost" aria-hidden="true">
        <img alt="" />
      </div>
      <div ref={wipeRef} className="wipe" aria-hidden="true">
        <p className="wipe__label display">{wipeLabel}</p>
      </div>
    </>
  );
}

/* het vliegende beeld staat op de eindplek en wordt alleen met transform verschoven en geschaald */
function placeGhost(ghost, r, src) {
  const img = ghost.querySelector('img');
  // altijd een beeld dat al op het scherm stond: komt uit de cache
  img.src = src;
  gsap.set(ghost, {
    visibility: 'visible',
    left: r.left,
    top: r.top,
    width: r.width,
    height: r.height,
    x: 0,
    y: 0,
    scale: 1,
    transformOrigin: '0 0'
  });
}
