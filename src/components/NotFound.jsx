import { Link } from 'react-router';
import Container from 'react-bootstrap/Container';

// Pagina per gli indirizzi che non esistono.
function NotFound() {
    return (
        <Container className='my-5 py-5 text-center'>
            <h1 className='font-fantasy display-6'>Pagina non trovata</h1>
            <p className='text-secondary'>Questo sentiero non porta da nessuna parte.</p>
            {/* Link cambia pagina senza ricaricare il sito, a differenza di <a href> */}
            <Link to='/' className='sort-link active'>← Torna al catalogo</Link>
        </Container>
    );
}

export default NotFound;
