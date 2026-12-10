import { toStars } from '../ratings';
import { useSettings } from '../settings/SettingsContext';

// Media delle stelle di un libro. rating è { average, count } oppure undefined (nessuna recensione).
// Lo screen reader legge l'aria-label al posto dei simboli ★☆.
function StarRating({ rating }) {
    const { t, locale } = useSettings();
    // Una cifra decimale nel formato della lingua: 4,2 in italiano, 4.2 in inglese.
    const oneDecimal = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

    if (!rating) return <span className='small text-secondary'>{t('stars.none')}</span>;

    const stars = toStars(rating.average);
    const average = oneDecimal.format(rating.average);
    const label = t('stars.label', { average, count: rating.count });

    return (
        <span className='small d-inline-flex align-items-center gap-1' role='img' aria-label={label}>
            <span className='review-stars' aria-hidden='true'>
                {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
            </span>
            <span className='text-secondary' aria-hidden='true'>{average} ({rating.count})</span>
        </span>
    );
}

export default StarRating;
