import { Link } from 'react-router';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';

function Header() {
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
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/" className=" text-secondary">Home</Nav.Link>
            <Nav.Link href="#link" className=" text-secondary">About</Nav.Link>
            <Nav.Link href="#link" className=" text-secondary">Browse</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Header;