import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';

function Header() {
  return (
    <Navbar className="bg-dark py-3">
      <Container>
        <Navbar.Brand href="#home" className=" text-white">EpiBooks</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link href="#home" className=" text-secondary">Home</Nav.Link>
            <Nav.Link href="#link" className=" text-secondary">About</Nav.Link>
            <Nav.Link href="#link" className=" text-secondary">Browse</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Header;