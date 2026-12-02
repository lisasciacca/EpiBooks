import Container from 'react-bootstrap/Container'

function Hero() {
  return (
    <section className="bg-light py-5">
      <Container className="text-center">
        <h1 className="display-5">Benvenuti in EpiBooks!</h1>
        <p className="fw-light mb-0">Il catalogo dei libri fantasy</p>
      </Container>
    </section>
  )
}

export default Hero