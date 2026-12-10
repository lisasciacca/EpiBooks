import { toStars } from '../ratings';

// Una cifra decimale con la virgola: 4,2
const oneDecimal = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Media delle stelle di un libro. rating è { average, count } oppure undefined (nessuna recensione).
// Lo screen reader legge l'aria-label al posto dei simboli ★☆.
function StarRating({ rating }) {
    if (!rating) return <span className='small text-secondary'>Nessuna recensione</span>;

    const stars = toStars(rating.average);
    const average = oneDecimal.format(rating.average);
    const label = `Media ${average} su 5, ${rating.count} ${rating.count === 1 ? 'recensione' : 'recensioni'}`;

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
