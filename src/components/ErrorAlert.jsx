import { Alert } from 'react-bootstrap';

// Avviso rosso con il messaggio d'errore.
// Il messaggio arriva come prop dal componente padre (CommentArea), che lo tiene nel suo stato.
function ErrorAlert({ message }) {
    return <Alert variant='danger'>Si è verificato un errore: {message}</Alert>;
}

export default ErrorAlert;
