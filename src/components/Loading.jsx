import { Spinner } from 'react-bootstrap';

// Indicatore di caricamento, mostrato mentre aspettiamo la risposta del server.
// role="status" e il testo visually-hidden servono agli screen reader:
// il testo non si vede sullo schermo, ma viene letto ad alta voce.
function Loading() {
    return (
        <div className='text-center my-3'>
            <Spinner animation='border' role='status'>
                <span className='visually-hidden'>Caricamento...</span>
            </Spinner>
        </div>
    );
}

export default Loading;
