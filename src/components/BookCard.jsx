import { Card } from 'react-bootstrap';
import StarRating from './StarRating';
import { useSettings } from '../settings/SettingsContext';

// Card di un libro: al clic chiama onSelect per avvisare il padre (Catalog), che apre la pagina del libro.
// I dati scendono con le props, gli eventi risalgono con le funzioni.
// coverOnly (facoltativa, di default false): mostra solo la copertina, senza titolo e stelle.
// rating: media delle stelle del libro; showRating è false finché le recensioni non sono arrivate.
// status: 'read' (etichetta "Letto"), 'toRead' (cuore) oppure null, dalla tua lista.
// children (facoltativi): pulsanti mostrati in una barra in fondo alla card (pagina "La tua lista").
function BookCard({ book, onSelect, rating, showRating = true, status = null, coverOnly = false, children }) {
    const { t } = useSettings();
    // Lo stato nella lista entra anche nell'aria-label, che lo screen reader legge al posto del contenuto.
    const statusText = status === 'read' ? t('card.statusRead') : status === 'toRead' ? t('card.statusToRead') : '';

    // Props che rendono cliccabile e usabile da tastiera (Invio o Spazio) la parte che apre il libro;
    // preventDefault evita che lo Spazio faccia scorrere la pagina.
    const openProps = {
        style: { cursor: 'pointer' },
        tabIndex: 0,
        role: 'button',
        'aria-label': t('card.open', { title: book.title }) + statusText,
        // Solo copertina: il titolo completo compare passando il mouse
        title: coverOnly ? book.title : undefined,
        onClick: () => onSelect(book.asin),
        onKeyDown: (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(book.asin);
            }
        },
    };

    const content = (
        <>
            {/* aspectRatio + object-fit-cover: copertine tutte uguali, senza deformarle */}
            <Card.Img
                variant="top"
                src={book.img}
                alt={book.title}
                className='object-fit-cover'
                style={{ aspectRatio: '2 / 3' }}
            />
            {/* Segni della tua lista, sopra la copertina (la Card ha già position: relative).
                Letto: nastro in diagonale sull'angolo; il contenitore esterno taglia le parti che escono. */}
            {status === 'read' && (
                <span className='list-ribbon'>
                    <span>{t('card.ribbon')}</span>
                </span>
            )}
            {status === 'toRead' && <span className='list-heart' aria-hidden='true'>♥</span>}
            {!coverOnly && (
                <Card.Body className='small pt-2'>
                    {/* book-title taglia a 2 righe; il titolo completo è nel tooltip (title) */}
                    <Card.Title as='p' className='book-title fs-6 fw-normal mb-2' title={book.title}>
                        {book.title}
                    </Card.Title>
                    {showRating && <StarRating rating={rating} />}
                </Card.Body>
            )}
        </>
    );

    // Senza pulsanti è la card intera ad aprire il libro.
    if (!children) {
        return (
            <Card className='book-card h-100' {...openProps}>
                {content}
            </Card>
        );
    }

    // Con i pulsanti apre il libro solo la parte sopra: un pulsante dentro un elemento cliccabile
    // aprirebbe anche il libro e confonderebbe lo screen reader.
    return (
        <Card className='book-card h-100'>
            <div className='book-card-link flex-grow-1' {...openProps}>
                {content}
            </div>
            <div className='book-card-actions'>{children}</div>
        </Card>
    );
}

export default BookCard;
