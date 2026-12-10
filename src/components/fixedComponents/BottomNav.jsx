import { NavLink } from 'react-router';
import { useSettings } from '../../settings/SettingsContext';

// Barra fissa in basso, solo su telefono (d-md-none): Home e La tua lista, come nelle app.
// Da 768px in su questi link stanno nella header.
// NavLink aggiunge la classe "active" alla pagina aperta (stile in App.css); end: Home è attivo solo su "/".
function BottomNav() {
    const { t } = useSettings();

    return (
        <nav className='bottom-nav d-md-none' aria-label={t('nav.mobile')}>
            <NavLink to='/' end className='bottom-nav-link'>
                {/* Icone decorative: il testo sotto dice già dove portano */}
                <svg aria-hidden='true' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                    <path d='M3 11l9-8 9 8' />
                    <path d='M5 10v10h5v-6h4v6h5V10' />
                </svg>
                {t('nav.home')}
            </NavLink>
            <NavLink to='/la-tua-lista' className='bottom-nav-link'>
                <svg aria-hidden='true' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                    <path d='M12 20s-7-4.4-9-8.6C1.6 8.3 3.6 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.4 3.3 4 6.4C19 15.6 12 20 12 20z' />
                </svg>
                {t('nav.myList')}
            </NavLink>
        </nav>
    );
}

export default BottomNav;
