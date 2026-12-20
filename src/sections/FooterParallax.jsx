import { useRef } from 'react';
import { brand, footer, hero } from '../content/site.js';
import ThemeToggle from '../components/ui/ThemeToggle.jsx';
import { gsap } from '../lib/motion.js';
import { useMotion } from '../hooks/useMotion.js';
import './FooterParallax.css';

/**
 * Footer: de inhoud ligt "onder" de pagina en schuift trager omhoog dan je scrolt,
 * terwijl een donkere laag erover wegtrekt. Alleen transform en opacity, gekoppeld aan de scroll.
 * Enkel op desktop met muis; op gsm en tablet een gewone, stilstaande footer.
 * Onderaan het woordmerk over de volle breedte.
 */
export default function FooterParallax() {
  const root = useRef(null);
  const year = new Date().getFullYear();

  useMotion(root, ({ full }) => {
    if (!full) return undefined;
    /* enkel met een muis: daar stuurt Lenis het scrollen en de footer in hetzelfde beeld aan.
       Op een aanraakscherm scrollt de browser zelf en kwam de verschuiving telkens een beeld te laat:
       de inhoud schokte en de footer voelde vast. Daar staat de footer gewoon stil. */
    if (!window.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)').matches) return undefined;
    const q = gsap.utils.selector(root);
    const scroll = { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true };
    gsap.fromTo(q('.footer-b__inner'), { yPercent: -35 }, { yPercent: 0, ease: 'none', scrollTrigger: scroll });
    gsap.fromTo(q('.footer-b__shade'), { opacity: 0.6 }, { opacity: 0, ease: 'none', scrollTrigger: scroll });
    return undefined;
  });

  return (
    <footer ref={root} className="footer-b" data-surface="deep">
      <div className="footer-b__inner">
        <div className="container footer-b__cols">
          <nav aria-label="Footer">
            <h2 className="footer-b__title">{footer.links.title}</h2>
            <ul className="footer-b__list">
              {footer.links.items.map(l => (
                <li key={l.href}>
                  <a className="footer-b__link" href={l.href}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="footer-b__title">{footer.socialsTitle}</h2>
            <ul className="footer-b__list">
              {brand.socials.map(s => (
                <li key={s.id}>
                  <a className="footer-b__link" href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer-b__title">{footer.contactTitle}</h2>
            <ul className="footer-b__list">
              <li>
                <a className="footer-b__link" href={`mailto:${brand.email}`}>
                  {brand.email}
                </a>
              </li>
            </ul>
            <div className="footer-b__theme">
              <span className="footer-b__small" aria-hidden="true">
                {footer.themeLabel}
              </span>
              <ThemeToggle />
            </div>
          </div>
        </div>

        <div className="container footer-b__end">
          <div className="footer-b__meta">
            <p className="footer-b__small">
              {hero.offer.before} {hero.offer.em}
              {hero.offer.after}
            </p>
            <p className="footer-b__small jp" lang="ja" aria-hidden="true">
              {brand.kanji} · {brand.kanjiLight}
            </p>
          </div>
          {/* woordmerk over de volle breedte: decoratief, de naam staat al in de header */}
          <p className="footer-b__word display" aria-hidden="true">
            {brand.name}
          </p>
          <div className="footer-b__bottom">
            <p className="footer-b__small">
              © {year} {footer.copyright}
            </p>
            <a className="footer-b__link footer-b__small" href="#top">
              {footer.toTop} ↑
            </a>
          </div>
        </div>
      </div>
      <span className="footer-b__shade" aria-hidden="true" />
    </footer>
  );
}
