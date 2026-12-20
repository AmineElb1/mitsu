import { useEffect, useRef, useState } from 'react';
import { brand, cta, footer } from '../content/site.js';
import Logo from '../components/ui/Logo.jsx';
import Button from '../components/ui/Button.jsx';
import MenuIcon from '../components/ui/MenuIcon.jsx';
import { gsap, duration, EASE } from '../lib/motion.js';
import { useScroll } from '../lib/SmoothScroll.jsx';
import { CustomEase } from 'gsap/CustomEase';
import './Header.css';

/* Hoogte van de bolle onderrand van het menu, in px (zelfde als in Header.css) */
const CURVE = 100;
/* in het menu staat 'Plan een kennismaking' als vierde link, in plaats van een aparte knop */
const menuLinks = footer.links.items;
/* Traag vertrekken, snel door het midden, zacht landen: voelt als een doek dat dichtschuift */
CustomEase.create('menu', 'M0,0 C0.76,0 0.24,1 1,1');

export default function Header() {
  const { lenis } = useScroll();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const barRef = useRef(null);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);
  const curveRef = useRef(null);
  const lastY = useRef(0);

  /* Intro: de balk zakt in na de hero-intro */
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from(barRef.current, {
        yPercent: -140,
        opacity: 0,
        duration: duration.slow,
        delay: 0.4
      });
    }, barRef);
    return () => ctx.revert();
  }, []);

  /* Verberg bij omlaag scrollen, toon bij omhoog (alleen als het menu dicht is) */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > lastY.current && y > window.innerHeight * 0.6 && !open);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);

  /* Menu start boven het scherm, met de bolle onderrand volledig uitgezet */
  useEffect(() => {
    gsap.set(menuRef.current, { yPercent: -100, y: -CURVE });
    gsap.set(curveRef.current, { scaleY: 1 });
  }, []);

  /* Menu zakt van boven over het scherm. De bolle rand trekt zich recht door alleen te schalen (scaleY), geen padmorph. */
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return undefined;
    }
    const menu = menuRef.current;
    const curve = curveRef.current;
    const items = menu.querySelectorAll('[data-menu-item]');
    gsap.killTweensOf([menu, curve, items]);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(menu, {
        yPercent: 0,
        y: 0,
        visibility: open ? 'visible' : 'hidden'
      });
      gsap.set(curve, { scaleY: 0 });
      gsap.set(items, { opacity: 1, y: 0 });
      return undefined;
    }

    const tl = gsap.timeline();
    if (open) {
      tl.set(menu, { visibility: 'visible' })
        .to(menu, { yPercent: 0, y: 0, duration: 0.8, ease: 'menu' }, 0)
        .to(curve, { scaleY: 0, duration: 1, ease: 'menu' }, 0)
        .fromTo(
          items,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.06,
            duration: duration.slow,
            ease: EASE
          },
          0.35
        );
    } else {
      tl.to(menu, { yPercent: -100, y: -CURVE, duration: 0.8, ease: 'menu' }, 0)
        .to(curve, { scaleY: 1, duration: 0.8, ease: 'menu' }, 0)
        .set(menu, { visibility: 'hidden' });
    }
    return () => tl.kill();
  }, [open]);

  /* Menu: Escape sluit, scrollen vergrendeld */
  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('menu-open');
    lenis()?.stop(); // ook het vloeiend scrollen stilzetten, anders scrolt het muiswiel de pagina eronder
    /* focus naar de eerste link, zodat toetsenbord en schermlezer meteen in het menu zitten */
    menuRef.current?.querySelector('a')?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('menu-open');
      lenis()?.start();
    };
  }, [open, lenis]);


  return (
    <header className={`header ${hidden ? 'is-hidden' : ''}`}>
      <div ref={barRef} className="header__bar">
        <a className="header__logo" href="#top" aria-label="Mitsu, naar de top">
          <Logo label="Mitsu" />
        </a>

        <div className="header__actions">
          <Button className="header__cta" variant="primary" href={cta.header.href} sheen>
            {cta.header.label}
          </Button>
          <button
            ref={toggleRef}
            className="header__burger"
            type="button"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(o => !o)}
          >
            <span className="sr-only">{open ? 'Sluit menu' : 'Open menu'}</span>
            <MenuIcon open={open} />
          </button>
        </div>
      </div>

      <div id="menu" ref={menuRef} className="menu" data-surface="night">
        <svg
          ref={curveRef}
          className="menu__curve"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M0 0 L100 0 Q50 200 0 0" />
        </svg>
        {/* aparte scrollbox: overflow op .menu zelf zou de bolle rand wegknippen */}
        <div className="menu__inner" data-lenis-prevent>
          <nav className="menu__nav" aria-label="Menu">
            <ul>
              {menuLinks.map((item, i) => (
                <li key={item.href} data-menu-item>
                  <a className="menu__link display" href={item.href} onClick={() => setOpen(false)}>
                    <span className="menu__num label">{String(i + 1).padStart(2, '0')}</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu__foot" data-menu-item>
            <p className="menu__kanji jp" lang="ja" aria-hidden="true">
              {brand.kanji} · {brand.kanjiLight}
            </p>
            <ul className="menu__socials">
              {brand.socials.map(s => (
                <li key={s.id}>
                  <a className="label" href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <a className="label" href={`mailto:${brand.email}`}>
                  E-mail
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
}
