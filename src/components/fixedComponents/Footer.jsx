import Container from 'react-bootstrap/Container'

const currentYear = new Date().getFullYear();

function Footer() {
  return (
    // site-footer (App.css): sfondo del tema e linea sottile in alto.
    // Una riga: copyright a sinistra, crediti a destra; su mobile vanno a capo (flex-wrap).
    <footer className="site-footer py-3">
      <Container className="d-flex justify-content-between flex-wrap gap-2 small text-secondary">
        <p className="mb-0">
          © {currentYear} <span className="font-fantasy text-body">EpiBooks</span> · Progetto Epicode
        </p>
        {/* Crediti della foto nella hero: la licenza Pexels non li richiede, ma è buona pratica */}
        <p className="mb-0">
          Foto del drago:{' '}
          <a
            href="https://www.pexels.com/it-it/foto/statua-di-un-drago-sulla-torre-del-castello-14746161/"
            className="link-light"
          >
            Axel Sandoval su Pexels
          </a>
        </p>
      </Container>
    </footer>
  )
}

export default Footer
