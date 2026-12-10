import { Alert } from 'react-bootstrap';
import { useSettings } from '../settings/SettingsContext';

// Avviso d'errore. children è il contenuto scritto tra i tag (qui il pulsante "Riprova").
function ErrorAlert({ message, children }) {
    const { t } = useSettings();

    return (
        <Alert variant='danger'>
            {/* mb-2 lascia spazio al pulsante, se c'è */}
            <p className={children ? 'mb-2' : 'mb-0'}>{t('common.error', { message })}</p>
            {children}
        </Alert>
    );
}

export default ErrorAlert;
