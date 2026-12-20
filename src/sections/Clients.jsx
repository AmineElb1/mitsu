import { Fragment } from 'react';
import { clients } from '../content/site.js';
import LogoCloud from '../components/ui/LogoCloud.jsx';
import SplitText from '../components/reactbits/SplitText.jsx';
import './Clients.css';

/** Doorlopende rij logo's van projecten waaraan we werkten: alleen de logo's, geen kaders. */
export default function Clients() {
  // geen loading="lazy": de rij schuift buiten beeld, en op gsm bleven er dan soms gaten tot het logo inlaadde
  const logo = (c, src, theme) => (
    <img
      className={`client client--${c.shape} ${c.invert ? 'is-inverted' : ''} ${theme ? `client--${theme}` : ''}`}
      src={src}
      alt={c.name}
      decoding="async"
    />
  );
  // met een aparte donkere versie staan beide in de rij; CSS toont alleen die van het actieve thema
  const items = clients.items.map(c =>
    c.logoDark ? (
      <Fragment key={c.name}>
        {logo(c, c.logo, 'light')}
        {logo(c, c.logoDark, 'dark')}
      </Fragment>
    ) : (
      <Fragment key={c.name}>{logo(c, c.logo)}</Fragment>
    )
  );

  return (
    <section id="projecten" className="clients section" aria-labelledby="clients-title">
      <div className="container clients__head">
        <SplitText as="h2" id="clients-title" className="clients__title display" splitType="words">
          {clients.title}
        </SplitText>
      </div>

      <div className="clients__band">
        <div className="clients__loop">
          <LogoCloud items={items} repeat={3} speed={75} speedOnHover={25} label="Logo's van projecten waaraan we werkten" />
        </div>
      </div>
    </section>
  );
}
