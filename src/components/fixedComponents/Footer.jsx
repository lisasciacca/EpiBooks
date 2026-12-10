import Container from 'react-bootstrap/Container'
import { useSettings } from '../../settings/SettingsContext'

const currentYear = new Date().getFullYear();

function Footer() {
  const { t } = useSettings()

  return (
    // site-footer (App.css): sfondo del tema e linea sottile in alto.
    // Mobile e tablet: copyright a sinistra, crediti a destra, che vanno a capo (flex-wrap).
    // Desktop (lg): tutto a sinistra, così l'etichetta di Netlify in basso a destra non copre niente.
    <footer className="site-footer pt-3">
      <Container className="d-flex justify-content-between justify-content-lg-start flex-wrap row-gap-2 column-gap-4 small text-secondary">
        <p className="mb-0">
          © {currentYear} <span className="font-fantasy text-body">EpiBooks</span> · {t('footer.project')}
        </p>
        {/* Crediti della foto nella hero: la licenza Pexels non li richiede, ma è buona pratica */}
        <p className="mb-0">
          {t('footer.photo')}{' '}
          <a
            href="https://www.pexels.com/it-it/foto/statua-di-un-drago-sulla-torre-del-castello-14746161/"
            className="link-light"
          >
            {t('footer.photoBy')}
          </a>
          {/* Attribuzione richiesta dalla licenza gratuita di Vecteezy (draghetto di "Libro non trovato") */}
          {' · '}{t('footer.dragon')}{' '}
          <a href="https://www.vecteezy.com/free-vector/baby-dragon" className="link-light">
            Vecteezy.com
          </a>
        </p>
      </Container>
    </footer>
  )
}

export default Footer
