import { Col, Row } from 'react-bootstrap';
import BookCard from './BookCard';

// "Visti di recente": gli ultimi libri aperti, dal più recente.
// Non ha uno stato suo: la lista vive in Catalog e arriva qui con le props (stato elevato);
// onSelect e onClear sono funzioni del padre.
function RecentlyViewed({ books, selected, onSelect, onClear }) {
    // Nessun libro visto: la sezione non compare (restituire null non disegna niente).
    if (books.length === 0) return null;

    return (
        // aria-labelledby collega la sezione al suo titolo per gli screen reader.
        <section className='mt-4' aria-labelledby='recent-title'>
            <div className='d-flex justify-content-between align-items-baseline mb-3'>
                <h2 id='recent-title' className='font-fantasy fs-5 mb-0'>Visti di recente</h2>
                <button
                    type='button'
                    className='sort-link small'
                    aria-label='Cancella i libri visti di recente'
                    onClick={onClear}
                >
                    Cancella
                </button>
            </div>

            {/* Una riga: 6 su PC, 3 su tablet, 2 su telefono.
                Le card in più vengono nascoste sugli schermi piccoli, così resta sempre una riga sola. */}
            <Row xs={2} sm={3} md={6} className='g-3'>
                {books.map((book, index) => (
                    <Col
                        key={book.asin}
                        className={index >= 3 ? 'd-none d-md-block' : index >= 2 ? 'd-none d-sm-block' : undefined}
                    >
                        {/* coverOnly: qui basta la copertina */}
                        <BookCard book={book} isSelected={selected === book.asin} onSelect={onSelect} coverOnly />
                    </Col>
                ))}
            </Row>
        </section>
    );
}

export default RecentlyViewed;
