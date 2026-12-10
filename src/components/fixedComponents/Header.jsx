import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { useSettings } from '../../settings/SettingsContext';
import { translate } from '../../i18n';

function Header() {
  // Dal context: traduzioni, lingua e accessibilità con le funzioni per cambiarle.
  const { t, lang, toggleLang, a11y, toggleA11y } = useSettings();
  // Avviso per lo screen reader quando cambia la lingua (letto dalla zona aria-live più sotto).
  const [announcement, setAnnouncement] = useState('');

  const changeLang = () => {
    const next = lang === 'it' ? 'en' : 'it';
    toggleLang();
    // translate con la lingua nuova: t userebbe ancora quella vecchia fino al prossimo render.
    setAnnouncement(translate(next, 'lang.changed'));
  };

  return (
    <Navbar className="bg-dark py-3">
      <Container>
        {/* Logo a sinistra della scritta. I file in public/ si richiamano con un percorso che parte da "/".
            alt="" perché il nome "EpiBooks" è già scritto accanto: lo screen reader non lo legge due volte.
            d-flex + align-items-center + gap-2 allineano logo e testo sulla stessa riga, con un po' di spazio.
            as={Link} to="/": il brand diventa un Link del router e riporta al catalogo senza ricaricare. */}
        <Navbar.Brand as={Link} to="/" className=" text-white d-flex align-items-center gap-2">
          <img src="/epibooks-logo.svg" alt="" width="40" height="32" />
          <span className="font-fantasy">EpiBooks</span>
        </Navbar.Brand>
        <Navbar.Collapse id="basic-navbar-nav">
          {/* Link in alto solo da 768px (d-none d-md-flex): su telefono stanno nella barra in basso (BottomNav) */}
          <Nav className="site-nav me-auto d-none d-md-flex">
            {/* NavLink aggiunge da solo la classe "active" quando la sua pagina è aperta (stile in App.css).
                end: "Home" è attivo solo su "/" esatto, non anche su /la-tua-lista. */}
            <Nav.Link as={NavLink} to="/" end>{t('nav.home')}</Nav.Link>
            <Nav.Link as={NavLink} to="/la-tua-lista">{t('nav.myList')}</Nav.Link>
          </Nav>
        </Navbar.Collapse>

        {/* Strumenti in alto a destra, fuori dalla navbar */}
        <div className="header-tools ms-auto">
          {/* Mostra la lingua in cui si passa. lang: la sigla e l'aria-label sono nell'altra lingua.
              L'aria-label inizia con il testo visibile, così funziona anche con i comandi vocali. */}
          <button
            type="button"
            className="lang-switch"
            lang={lang === 'it' ? 'en' : 'it'}
            aria-label={t('lang.label')}
            onClick={changeLang}
          >
            {t('lang.button')}
          </button>

          {/* Interruttore: role="switch" e aria-checked dicono allo screen reader se è acceso */}
          <button
            type="button"
            className="a11y-switch"
            role="switch"
            aria-checked={a11y}
            onClick={toggleA11y}
          >
            <span className="a11y-switch-track" aria-hidden="true">
              <span className="a11y-switch-thumb" />
            </span>
            <span className="a11y-switch-label">{t('a11y.label')}</span>
          </button>
        </div>

        {/* Zona aria-live: lo screen reader legge il testo ogni volta che cambia, senza spostare il focus */}
        <p className="visually-hidden" role="status" aria-live="polite">{announcement}</p>
      </Container>
    </Navbar>
  );
}

export default Header;