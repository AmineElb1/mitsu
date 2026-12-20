/* Beelden van projecten in twee maten: het origineel en een half zo brede versie (-960 / -390).
   Op gsm en in kleine kaarten kiest de browser de kleine: minder te laden én te decoderen,
   wat haperen tijdens het draaien of schuiven voorkomt. */
const SMALL = { desktop: 960, gsm: 390 };
const FULL = { desktop: 1920, gsm: 780 };

export function shotImg(projectId, shot) {
  const device = shot.device ?? 'desktop';
  const base = `/projects/${projectId}/${shot.src}`;
  return {
    src: `${base}.webp`,
    srcSet: `${base}-${SMALL[device]}.webp ${SMALL[device]}w, ${base}.webp ${FULL[device]}w`
  };
}

/* hoe breed een beeld op de projectpagina staat (zie ProjectDetail.css): desktop hoogte min(50svh, 34vw).
   Op gsm is het beeld 86vw, maar we geven bewust 320px op: zo kiest ook een iPhone (3× scherm) de 960-versie.
   Die is daar nog bijna 3× scherp, en vijf beelden van 1920 px decoderen kost een gsm veel geheugen. */
export const detailSizes = {
  desktop: '(min-width: 900px) min(80svh, 54.4vw), 320px',
  gsm: '(min-width: 900px) min(23.1svh, 15.7vw), 25vw'
};
