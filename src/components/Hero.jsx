import Container from 'react-bootstrap/Container'
import { useSettings } from '../settings/SettingsContext'

function Hero() {
  const { t } = useSettings()

  return (
    // hero (App.css): foto del drago con un velo scuro, per leggere il testo bianco.
    // d-flex + align-items-center centrano il testo in verticale nella hero più alta.
    <section className="hero d-flex align-items-center pt-5">
      <Container className="text-center text-white">
        <h1 className="display-5 font-fantasy">{t('hero.title')}</h1>
        {/* Linea rossa decorativa tra titolo e frase: aria-hidden la nasconde allo screen reader */}
        <div className="hero-divider" aria-hidden="true" />
        <p className="hero-tagline mb-0">{t('hero.tagline')}</p>
      </Container>
    </section>
  )
}

export default Hero