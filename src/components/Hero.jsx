import Container from 'react-bootstrap/Container'

function Hero() {
  return (
    // hero (App.css): foto del drago con un velo scuro, per leggere il testo bianco.
    // d-flex + align-items-center centrano il testo in verticale nella hero più alta.
    <section className="hero d-flex align-items-center pt-5">
      <Container className="text-center text-white">
        <h1 className="display-5 font-fantasy">Benvenuti in EpiBooks!</h1>
        {/* Linea rossa decorativa tra titolo e frase: aria-hidden la nasconde allo screen reader */}
        <div className="hero-divider" aria-hidden="true" />
        <p className="hero-tagline mb-0">Scegli il tuo prossimo viaggio oltre i confini del mondo.</p>
      </Container>
    </section>
  )
}

export default Hero