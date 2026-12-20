/* Doorlopende logo-rij, naar het idee van de 21st "logo-cloud-3" (InfiniteSlider), zonder framer-motion.
   De beweging is één Web Animation op transform: de browser speelt die los van JavaScript af, dus ze hapert
   niet tijdens het scrollen op een iPhone (de oude versie stuurde de rij elke frame zelf aan). */
import { useEffect, useRef } from 'react';
import './LogoCloud.css';

/**
 * @param items   logo-elementen (img); één set wordt `repeat` keer herhaald zodat de rij breder is dan het scherm
 * @param speed   pixels per seconde
 * @param speedOnHover  pixels per seconde onder de muis (zacht vertragen in plaats van stoppen)
 */
export default function LogoCloud({ items, speed = 60, speedOnHover = 20, repeat = 3, label, className = '' }) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const root = rootRef.current;
    const track = trackRef.current;
    let anim = null;

    // duur volgt de echte breedte: zo blijft de snelheid gelijk, ook als logo's later inladen of het scherm draait
    const start = () => {
      const half = track.scrollWidth / 2;
      if (!half) return;
      const progress = anim ? anim.effect.getComputedTiming().progress ?? 0 : 0;
      anim?.cancel();
      anim = track.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(-50%,0,0)' }], {
        duration: (half / speed) * 1000,
        iterations: Infinity,
        easing: 'linear'
      });
      anim.currentTime = progress * anim.effect.getTiming().duration;
    };
    start();
    const ro = new ResizeObserver(start);
    ro.observe(track);

    // zacht naar de nieuwe snelheid toe, niet in één schok
    let raf = 0;
    const ease = target => {
      cancelAnimationFrame(raf);
      const step = () => {
        if (!anim) return;
        const rate = anim.playbackRate + (target - anim.playbackRate) * 0.12;
        anim.updatePlaybackRate(Math.abs(rate - target) < 0.01 ? target : rate);
        if (anim.playbackRate !== target) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const slow = () => ease(speedOnHover / speed);
    const normal = () => ease(1);
    // enkel met een muis: op gsm zou een tik de rij traag laten 'plakken'
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (mouse) {
      root.addEventListener('pointerenter', slow);
      root.addEventListener('pointerleave', normal);
    }

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      anim?.cancel();
      if (mouse) {
        root.removeEventListener('pointerenter', slow);
        root.removeEventListener('pointerleave', normal);
      }
    };
  }, [speed, speedOnHover]);

  const set = hidden => (
    <ul className="logo-cloud__set" aria-hidden={hidden || undefined}>
      {Array.from({ length: repeat }, (_, r) =>
        items.map((node, i) => (
          <li className="logo-cloud__item" key={`${r}-${i}`} aria-hidden={r > 0 ? true : undefined}>
            {node}
          </li>
        ))
      )}
    </ul>
  );

  return (
    <div ref={rootRef} className={`logo-cloud ${className}`} role="region" aria-label={label}>
      <div ref={trackRef} className="logo-cloud__track">
        {set(false)}
        {set(true)}
      </div>
    </div>
  );
}
