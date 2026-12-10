import { Card } from 'react-bootstrap';
import StarRating from './StarRating';

// Card di un libro: al clic chiama onSelect per avvisare il padre (Catalog), che apre la pagina del libro.
// I dati scendono con le props, gli eventi risalgono con le funzioni.
// coverOnly (facoltativa, di default false): mostra solo la copertina, senza titolo e stelle.
// rating: media delle stelle del libro; showRating è false finché le recensioni non sono arrivate.
function BookCard({ book, onSelect, rating, showRating = true, coverOnly = false }) {
    return (
        // tabIndex, role, aria-label e onKeyDown rendono la card usabile da tastiera (Invio o Spazio)
        // e con lo screen reader; preventDefault evita che lo Spazio faccia scorrere la pagina.
        <Card
            className='book-card h-100'
            style={{ cursor: 'pointer' }}
            tabIndex={0}
            role='button'
            aria-label={`Dettagli di ${book.title}`}
            // Solo copertina: il titolo completo compare passando il mouse
            title={coverOnly ? book.title : undefined}
            onClick={() => onSelect(book.asin)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(book.asin);
                }
            }}
        >
            {/* aspectRatio + object-fit-cover: copertine tutte uguali, senza deformarle */}
            <Card.Img
                variant="top"
                src={book.img}
                alt={book.title}
                className='object-fit-cover'
                style={{ aspectRatio: '2 / 3' }}
            />
            {!coverOnly && (
                <Card.Body className='small pt-2'>
                    {/* book-title taglia a 2 righe; il titolo completo è nel tooltip (title) */}
                    <Card.Title as='p' className='book-title fs-6 fw-normal mb-2' title={book.title}>
                        {book.title}
                    </Card.Title>
                    {showRating && <StarRating rating={rating} />}
                </Card.Body>
            )}
        </Card>
    );
}

export default BookCard;
