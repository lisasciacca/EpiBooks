import { Spinner } from 'react-bootstrap';
import { useSettings } from '../settings/SettingsContext';

// Spinner di caricamento; il testo visually-hidden lo legge solo lo screen reader.
function Loading() {
    const { t } = useSettings();

    return (
        <div className='text-center my-3'>
            <Spinner animation='border' role='status'>
                <span className='visually-hidden'>{t('common.loading')}</span>
            </Spinner>
        </div>
    );
}

export default Loading;
