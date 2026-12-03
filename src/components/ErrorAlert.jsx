import { Alert } from 'react-bootstrap';

// Avviso rosso con il messaggio d'errore.
// Riceve due props dal componente padre (CommentArea):
// - message: il messaggio d'errore, che il padre tiene nel suo stato;
// - children: quello che il padre scrive TRA i tag <ErrorAlert>...</ErrorAlert> (capitolo 26),
//   qui il pulsante "Riprova". Se il padre non mette niente tra i tag, children è vuoto e non si vede nulla.
function ErrorAlert({ message, children }) {
    return (
        <Alert variant='danger'>
            {/* mb-2 lascia spazio al pulsante sotto; senza children il margine non serve */}
            <p className={children ? 'mb-2' : 'mb-0'}>Si è verificato un errore: {message}</p>
            {children}
        </Alert>
    );
}

export default ErrorAlert;
