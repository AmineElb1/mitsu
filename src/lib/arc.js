/* Gedeelde rekenhulp voor carrousels die rondlopen (projectenpagina). De boog zelf is weg (zie _to_delete). */

/* waar kaart i staat ten opzichte van de positie, rond gemaakt naar [-n/2, n/2) */
export function offsetOf(i, pos, n) {
  const d = (((i - pos) % n) + n) % n;
  return d >= n / 2 ? d - n : d;
}
