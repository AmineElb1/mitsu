import { useLayoutEffect, useRef, useState } from 'react';
import { brand, contact, contactSteps as t } from '../content/site.js';
import SectionLabel from '../components/ui/SectionLabel.jsx';
import Button from '../components/ui/Button.jsx';
import { gsap, duration } from '../lib/motion.js';
import { insertAanvraag, supabaseReady } from '../lib/supabase.js';
import './Contact.css';
import './ContactSteps.css';

const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const K = t.kinds;
const Q = t.questions;

/* welke vragen bij welke keuze horen: bestellen krijgt één extra vraag, "iets anders" enkel een tekstvak */
const stepsFor = kind => {
  if (kind === K.other) return ['kind', 'other', 'name', 'email', 'check'];
  // de optionele vraag komt als voorlaatste, vlak voor het nakijken
  const site = ['business', 'hasSite', 'name', 'email', 'extra', 'check'];
  return kind === K.order ? ['kind', 'delivery', ...site] : ['kind', ...site];
};

const CHOICES = {
  kind: Object.values(K),
  delivery: Q.delivery.options,
  hasSite: Q.hasSite.options
};
const TEXT = { business: 'input', name: 'input', email: 'input', extra: 'textarea', other: 'textarea' };

const EMPTY = { kind: K.site, delivery: Q.delivery.options[0], business: '', hasSite: Q.hasSite.options[0], extra: '', other: '', name: '', email: '' };

const Check = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/* lijnicoontjes per keuze, zelf getekend (geen icon-library) */
const ICON = d => (
  <svg viewBox="0 0 32 32" focusable="false">
    <path d={d} />
  </svg>
);
const ICONS = {
  'Informatieve website': ICON('M5 7h22v18H5z M5 12h22 M9 9.5h1 M12 9.5h1 M9 16h9 M9 20h14'),
  'Website met bestellen': ICON('M7 11h18l-1.5 14h-15z M12 11V9a4 4 0 0 1 8 0v2 M13 17h6'),
  'Iets anders': ICON('M6 8h20v13H15l-5 4v-4H6z M11 13h10 M11 16.5h6'),
  'Enkel afhalen': ICON('M5 13l3-6h16l3 6 M5 13h22v12H5z M13 25v-6h6v6'),
  'Enkel levering': ICON('M4 9h14v12H4z M18 13h5l4 4v4h-9 M9 24a2 2 0 1 0 0-.1 M22 24a2 2 0 1 0 0-.1'),
  Allebei: ICON('M6 11h17 M19 7l4 4-4 4 M26 21H9 M13 17l-4 4 4 4'),
  'Nog niet': ICON('M16 7v18 M7 16h18'),
  'Ja, maar ze moet beter': ICON('M25 12a9.5 9.5 0 1 0 1 6 M25 6v6h-6')
};

/* icoontjes bij de invulvragen, in dezelfde lijnstijl */
const ENTRY_ICONS = {
  business: ICONS['Enkel afhalen'],
  name: ICON('M16 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M6 27c1-5.5 5-8 10-8s9 2.5 10 8'),
  email: ICON('M4 8h24v16H4z M4.5 8.5L16 17l11.5-8.5'),
  extra: ICON('M20 6l6 6-13 13H7v-6z M17 9l6 6'),
  other: ICONS['Iets anders']
};

/**
 * Contact: één vraag tegelijk, gecentreerd, beginnend met wat je nodig hebt.
 * Vanaf de tweede vraag staat bovenaan een stappenbalk; afgeronde stappen klik je aan om terug te gaan.
 * Elke stap is een eigen formulier, zodat Enter "verder" is.
 */
export default function ContactSteps() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState('');
  const [button, setButton] = useState('idle'); // idle | sending | failed
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const stage = useRef(null);
  const moved = useRef(false); // pas focus verplaatsen na een eerste stap, niet bij het laden van de pagina
  const visited = useRef(new Set()); // vragen die al eens beantwoord zijn

  const steps = stepsFor(values.kind);
  const id = steps[step];
  const answers = steps.slice(0, -1);
  const name = values.name.trim();
  const fill = text => text.replace('{naam}', name);
  const set = (key, value) => {
    setError('');
    setValues(v => ({ ...v, [key]: value }));
  };

  // nieuwe vraag: kort omhoog infaden; focus op het veld, of bij een keuze op de vraag zelf.
  // Op een aanraakscherm altijd op de vraag: focus op een veld opent daar meteen het toetsenbord,
  // terwijl de bezoeker eerst de vraag wil lezen. Tikken op het veld opent het toetsenbord wel.
  useLayoutEffect(() => {
    if (!moved.current || !stage.current) return;
    const el = stage.current;
    const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
    const field = touch ? null : el.querySelector('input:not([type="radio"]), textarea');
    (field || el.querySelector('h2'))?.focus({ preventScroll: true });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(el, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: duration.base, ease: 'mitsu', clearProps: 'transform,opacity' });
  }, [step, sent]);

  // een keuzekaart kiest en gaat meteen door naar de volgende vraag
  const choose = value => {
    setValues(v => ({ ...v, [id]: value }));
    go(step + 1);
  };

  const go = i => {
    if (i > step) visited.current.add(id);
    moved.current = true;
    setError('');
    setFailed(false);
    setStep(i);
  };

  const next = event => {
    event.preventDefault();
    if (id === 'business' && !values.business.trim()) return setError(t.errors.business);
    if (id === 'other' && !values.other.trim()) return setError(t.errors.other);
    if (id === 'name' && !name) return setError(contact.errors.name);
    if (id === 'email' && !emailOk(values.email.trim())) return setError(contact.errors.email);
    go(step + 1);
  };

  // de database kent enkel onderwerp en bericht: de antwoorden gaan als leesbare regels mee
  const message = () => {
    if (values.kind === K.other) return values.other.trim();
    return answers
      .filter(k => !['kind', 'name', 'email'].includes(k))
      .map(k => `${Q[k].summary}: ${values[k].trim() || t.empty}`)
      .join('\n');
  };

  const send = async event => {
    event.preventDefault();
    if (button === 'sending') return;
    // honeypot: enkel bots vullen dit veld in; dan doen we alsof alles lukte
    if (event.currentTarget.elements.website?.value) {
      moved.current = true;
      setSent(true);
      return;
    }
    setFailed(false);
    setButton('sending');
    const minimum = new Promise(r => setTimeout(r, 700)); // spinner even tonen, een flits leest als een fout
    try {
      if (!supabaseReady) throw new Error('niet gekoppeld'); // eerlijk mislukken, nooit doen alsof
      const onderwerp = values.kind === K.order ? `${values.kind} (${values.delivery.toLowerCase()})` : values.kind;
      await Promise.all([insertAanvraag({ naam: name, email: values.email.trim(), onderwerp, bericht: message() }), minimum]);
      setButton('idle');
      moved.current = true;
      setSent(true);
    } catch {
      await minimum;
      setButton('failed');
      setFailed(true);
      setTimeout(() => setButton('idle'), 2500);
    }
  };

  const restart = () => {
    visited.current = new Set();
    setValues(EMPTY);
    setSent(false);
    go(0);
  };

  const q = Q[id];
  const errorId = 'steps-error';
  // invulvraag in dezelfde rijstijl als de keuzes: icoon links, grote tekst
  const textField = () => {
    const area = TEXT[id] === 'textarea';
    const props = {
      id: `steps-${id}`,
      className: 'steps__control',
      placeholder: q.placeholder,
      value: values[id],
      onChange: e => set(id, e.target.value),
      'aria-invalid': error ? 'true' : undefined,
      'aria-describedby': error ? errorId : undefined
    };
    return (
      <div className={`steps__entry ${area ? 'steps__entry--area' : ''} ${error ? 'has-error' : ''}`}>
        <span className="steps__choice-icon" aria-hidden="true">
          {ENTRY_ICONS[id]}
        </span>
        <label className="sr-only" htmlFor={`steps-${id}`}>
          {q.label}
        </label>
        {area ? (
          <textarea {...props} rows={3} maxLength={4000} />
        ) : (
          <input
            {...props}
            type={id === 'email' ? 'email' : 'text'}
            inputMode={id === 'email' ? 'email' : undefined}
            autoComplete={id === 'business' ? 'organization' : id}
            maxLength={id === 'email' ? 200 : 120}
          />
        )}
      </div>
    );
  };

  return (
    <section id="contact" className="contact steps section" data-surface="deep" aria-labelledby="steps-title">
      <div className="contact__bg" aria-hidden="true">
        <div className="contact__water" />
      </div>

      <div className="container steps__grid">
        <div className="steps__main">
          <SectionLabel n={5} total={5}>
            {contact.label}
          </SectionLabel>

          {/* stappenbalk pas vanaf de tweede vraag: de eerste keuze bepaalt hoeveel stappen er zijn */}
          {step > 0 && !sent && (
            <nav className="stepper" aria-label={t.progress}>
              <ol className="stepper__list" style={{ '--count': steps.length }}>
                {steps.map((key, i) => {
                  const state = i < step ? 'is-done' : i === step ? 'is-current' : '';
                  const label = Q[key].summary;
                  return (
                    <li key={key} className={`stepper__item ${state}`} aria-current={i === step ? 'step' : undefined}>
                      {i > 0 && (
                        <span className="stepper__line" aria-hidden="true">
                          <span className="stepper__fill" />
                        </span>
                      )}
                      {i < step ? (
                        <button type="button" className="stepper__dot" onClick={() => go(i)}>
                          <Check />
                          <span className="sr-only">
                            {t.edit}: {label}
                          </span>
                        </button>
                      ) : (
                        <span className="stepper__dot">{i + 1}</span>
                      )}
                      <span className="stepper__label label" aria-hidden={i === step ? undefined : 'true'}>
                        {label}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p className="stepper__now label">
                {t.step} {step + 1} / {steps.length} · {Q[id].summary}
              </p>
            </nav>
          )}

          <div ref={stage} className="steps__stage">
            {sent ? (
              <div className="steps__done" role="status">
                <h2 id="steps-title" className="steps__question" tabIndex={-1}>
                  {fill(t.sentTitle)}
                </h2>
                <p className="steps__hint">{t.sentText}</p>
                <button type="button" className="steps__back" onClick={restart}>
                  {t.again}
                </button>
              </div>
            ) : (
              <form className="steps__form" onSubmit={id === 'check' ? send : next} noValidate>
                <div className="steps__ask">
                  <h2 id="steps-title" className="steps__question" tabIndex={-1}>
                    {fill(q.title)}
                  </h2>
                  {q.hint && <p className="steps__hint">{q.hint}</p>}
                </div>

                {CHOICES[id] && (
                  <div className="steps__choices" role="group" aria-labelledby="steps-title">
                    {CHOICES[id].map(option => {
                      // pas als "gekozen" tonen als je deze vraag al eens beantwoordde (bij teruggaan)
                      const picked = visited.current.has(id) && values[id] === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          className={`steps__choice ${picked ? 'is-picked' : ''}`}
                          aria-pressed={picked}
                          onClick={() => choose(option)}
                        >
                          <span className="steps__choice-icon" aria-hidden="true">
                            {ICONS[option]}
                          </span>
                          <span className="steps__choice-body">
                            <span className="steps__choice-title">{option}</span>
                            <span className="steps__choice-text">{t.choiceText[option]}</span>
                          </span>
                          <span className="steps__choice-arrow" aria-hidden="true">
                            <svg viewBox="0 0 24 24" focusable="false">
                              <path d="M5 12h14M13 6l6 6-6 6" />
                            </svg>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {TEXT[id] && textField()}

                {error && (
                  <p className="field__error" id={errorId}>
                    {error}
                  </p>
                )}

                {id === 'check' && (
                  <dl className="steps__list">
                    {answers.map((key, i) => (
                      <div key={key} className="steps__row">
                        <dt className="label">{Q[key].summary}</dt>
                        <dd>
                          <button type="button" className="steps__value" onClick={() => go(i)} title={t.edit}>
                            <span className="sr-only">
                              {t.edit} {Q[key].summary.toLowerCase()}:{' '}
                            </span>
                            {values[key].trim() || t.empty}
                          </button>
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {id === 'check' && (
                  <div className="contact__hp" aria-hidden="true">
                    <label htmlFor="steps-website">Website</label>
                    <input id="steps-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                  </div>
                )}

                {/* Terug links, Volgende (of Versturen) rechts; bij een keuzevraag ga je verder door te kiezen */}
                <div className="steps__nav">
                  {step > 0 && (
                    <button type="button" className="steps__back" onClick={() => go(step - 1)}>
                      {t.back}
                    </button>
                  )}
                  {TEXT[id] && (
                    <Button variant="primary" type="submit">
                      {t.next}
                    </Button>
                  )}
                  {id === 'check' && (
                    <Button variant="primary" type="submit" status={button} aria-disabled={button === 'sending' || undefined}>
                      {contact.submit}
                    </Button>
                  )}
                </div>

                <div role="status" aria-live="polite">
                  {failed && (
                    <p className="contact__failed">
                      {contact.failed} <a href={`mailto:${brand.email}`}>{brand.email}</a>.
                    </p>
                  )}
                </div>
                {id === 'check' && <p className="contact__privacy label">{contact.privacy}</p>}
              </form>
            )}
          </div>

          <p className="contact__mail label">
            <span>Liever mailen?</span>
            <a href={`mailto:${brand.email}`}>{brand.email}</a>
          </p>
        </div>

      </div>
    </section>
  );
}
