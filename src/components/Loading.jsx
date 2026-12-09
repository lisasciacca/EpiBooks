import { Spinner } from 'react-bootstrap';

// Spinner di caricamento; il testo visually-hidden lo legge solo lo screen reader.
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
