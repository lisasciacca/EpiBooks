import Container from 'react-bootstrap/Container'

const currentYear = new Date().getFullYear();

function Footer() {
  return (
    <footer className="bg-dark text-white py-3">
      <Container className="text-center small">
        <p className="mb-0">
          <strong>EPICODE</strong> - Copyright {currentYear}
        </p>
      </Container>
    </footer>
  )
}

export default Footer