import { useEffect, useState } from 'react';

/* De projecten hebben een echt adres: /projecten (overzicht) en /projecten/<id> (één project).
   Het blijft één pagina (de homepagina blijft eronder staan); vercel.json stuurt die adressen naar index.html. */
const BASE = '/projecten';

export const projectsHref = BASE;
export const projectHref = id => `${BASE}/${id}`;

/** { open: overzicht of project zichtbaar, id: open project of null } */
export function parseRoute(path = window.location.pathname) {
  const clean = path.replace(/\/+$/, '');
  if (clean === BASE) return { open: true, id: null };
  if (clean.startsWith(`${BASE}/`)) return { open: true, id: decodeURIComponent(clean.slice(BASE.length + 1)) };
  return { open: false, id: null };
}

const EVENT = 'mitsu:route';
const emit = () => window.dispatchEvent(new Event(EVENT));

/* oude deellinks (#werk/<id>) blijven werken */
if (typeof window !== 'undefined' && window.location.hash.startsWith('#werk/')) {
  window.history.replaceState(null, '', projectHref(decodeURIComponent(window.location.hash.slice(6))));
}

/** Naar een adres binnen de site, zonder de pagina te herladen. */
export function go(href) {
  if (href === window.location.pathname) return;
  window.history.pushState({ prev: window.location.pathname }, '', href);
  emit();
}

/** Terug naar `href`: kwam je daar net vandaan, dan een echte stap terug (zo klopt de terugknop van de browser). */
export function goBack(href) {
  if (window.history.state?.prev === href) window.history.back();
  else go(href);
}

/* links naar / en /projecten… opvangen, zodat ze niet de hele site herladen */
const internal = href => href === '/' || href === BASE || href.startsWith(`${BASE}/`);

export function useRoute() {
  const [route, setRoute] = useState(() => parseRoute());
  useEffect(() => {
    const sync = () =>
      setRoute(prev => {
        const next = parseRoute();
        return prev.open === next.open && prev.id === next.id ? prev : next;
      });
    const onClick = e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest?.('a[href]');
      const href = link?.getAttribute('href');
      if (!href || !internal(href) || link.target) return;
      e.preventDefault();
      go(href);
    };
    window.addEventListener('popstate', sync);
    window.addEventListener(EVENT, sync);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(EVENT, sync);
      document.removeEventListener('click', onClick);
    };
  }, []);
  return route;
}
