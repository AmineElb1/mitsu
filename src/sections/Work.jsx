import { useEffect, useRef } from 'react';
import { work } from '../content/site.js';
import SectionLabel from '../components/ui/SectionLabel.jsx';
import Heading from '../components/ui/Heading.jsx';
import { projectsHref } from '../lib/projectRoute.js';
import { gsap, duration } from '../lib/motion.js';
import { useMotion } from '../hooks/useMotion.js';
import { shotImg } from '../lib/shots.js';
import './Work.css';

/* één beeld per project: de homepagina van elke site */
const covers = work.items.map(p => ({ ...shotImg(p.id, p.shots[0]), title: p.title }));

/* Ons werk op home: geen losse projecten, één duidelijke weg naar de projectenpagina.
   Eén grote kaart die in 3D meekantelt; de beelden zweven op verschillende diepte. */
export default function Work() {
  const root = useRef(null);
  const card = useRef(null);

  useMotion(root, ({ full }) => {
    if (!full) return undefined;
    gsap.from(card.current, {
      opacity: 0,
      y: '3em',
      duration: duration.slow * 1.3,
      scrollTrigger: { trigger: card.current, start: 'top 85%', once: true }
    });
    return undefined;
  });

  /* kantelen enkel met een muis en zonder "minder beweging"; op gsm staat de kaart gewoon stil */
  useEffect(() => {
    const el = card.current;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const move = e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / 40;
      const y = (e.clientY - r.top - r.height / 2) / 40;
      el.style.transform = `rotateY(${x}deg) rotateX(${-y}deg)`;
    };
    const enter = () => el.classList.add('is-lifted');
    const leave = () => {
      el.classList.remove('is-lifted');
      el.style.transform = '';
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <section ref={root} id="werk" className="work work--tilt section" aria-labelledby="work-title">
      <div className="container">
        <div className="work__head">
          <SectionLabel n={4} total={5}>
            {work.label}
          </SectionLabel>
        </div>
        <Heading id="work-title" className="work__title" parts={work.title} />
        <p className="work__note label">{work.intro}</p>

        <div className="work-tilt">
          <a ref={card} className="work-tilt__card" href={projectsHref}>
            <span className="work-tilt__stack" aria-hidden="true">
              {covers.map((c, i) => (
                <span key={c.src} className="work-tilt__shot" style={{ '--i': i }}>
                  <img
                    src={c.src}
                    srcSet={c.srcSet}
                    sizes="(min-width: 900px) 25rem, 45vw"
                    alt=""
                    width="1920"
                    height="1200"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
              ))}
            </span>
            <span className="work-tilt__foot">
              <span className="work-tilt__cta display">
                {work.cta}
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
