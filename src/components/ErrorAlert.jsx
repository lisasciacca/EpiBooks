import { Alert } from 'react-bootstrap';

// Avviso d'errore. children è il contenuto scritto tra i tag (qui il pulsante "Riprova").
function ErrorAlert({ message, children }) {
    return (
        <Alert variant='danger'>
            {/* mb-2 lascia spazio al pulsante, se c'è */}
            <p className={children ? 'mb-2' : 'mb-0'}>Si è verificato un errore: {message}</p>
            {children}
        </Alert>
    );
}

export default ErrorAlert;
