import { Link } from 'react-router';
import Container from 'react-bootstrap/Container';
import { useSettings } from '../settings/SettingsContext';

// Pagina per gli indirizzi che non esistono.
function NotFound() {
    const { t } = useSettings();

    return (
        <Container className='my-5 py-5 text-center'>
            <h1 className='font-fantasy display-6'>{t('notFound.title')}</h1>
            <p className='text-secondary'>{t('notFound.text')}</p>
            {/* Draghetto decorativo (Vecteezy, crediti nel footer), come in "Libro non trovato" */}
            <img src='/baby-dragon.svg' alt='' className='not-found-dragon d-block mx-auto my-4' />
            {/* Link cambia pagina senza ricaricare il sito, a differenza di <a href> */}
            <Link to='/' className='sort-link active'>{t('common.back')}</Link>
        </Container>
    );
}

export default NotFound;
