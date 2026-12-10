import { Link, useNavigate } from 'react-router';
import { Col, Container, Row } from 'react-bootstrap';
import fantasy from '../data/fantasy.json';
import BookCard from './BookCard';
import { useSettings } from '../settings/SettingsContext';

// Pagina "La tua lista": libri da leggere e letti, in due sezioni.
// In fondo a ogni card due interruttori, "Da leggere" e "Letto": spostano il libro o, se già attivi, lo tolgono.
// list, getStatus e onStatusChange arrivano da App; ratings serve per le stelle delle card.
function MyList({ list, ratings, getStatus, onStatusChange }) {
    const { t } = useSettings();
    const navigate = useNavigate();
    const openBook = (asin) => navigate(`/libro/${asin}`);

    // Da asin a libri completi; filter(Boolean) scarta eventuali asin non più presenti nel catalogo.
    const toBooks = (asins) => asins.map((asin) => fantasy.find((book) => book.asin === asin)).filter(Boolean);

    // Le due sezioni hanno la stessa forma: cambiano titolo, libri e testo se vuota.
    const sections = [
        {
            id: 'to-read',
            title: t('myList.toRead'),
            books: toBooks(list.toRead),
            empty: t('myList.emptyToRead'),
        },
        {
            id: 'read',
            title: t('myList.read'),
            books: toBooks(list.read),
            empty: t('myList.emptyRead'),
        },
    ];

    // Interruttore: cliccando lo stato già attivo il libro esce dalla lista (null).
    const toggle = (asin, value) => onStatusChange(asin, getStatus(asin) === value ? null : value);

    return (
        <Container className='my-5'>
            <h1 className='font-fantasy fs-2'>{t('myList.title')}</h1>
            <p className='text-secondary small'>{t('myList.saved')}</p>

            {sections.map((section) => (
                // aria-labelledby collega ogni sezione al suo titolo per gli screen reader.
                <section key={section.id} className='mt-5' aria-labelledby={`${section.id}-title`}>
                    <h2 id={`${section.id}-title`} className='font-fantasy fs-4 mb-3'>
                        {section.title} <span className='text-secondary fs-6'>({section.books.length})</span>
                    </h2>

                    {section.books.length === 0 ? (
                        <p className='text-secondary my-list-empty'>
                            {section.empty} <Link to='/' className='sort-link active'>{t('myList.goCatalog')}</Link>
                        </p>
                    ) : (
                        <Row xs={2} sm={3} md={4} lg={5} xl={6} className='g-3'>
                            {section.books.map((book) => {
                                const status = getStatus(book.asin);
                                return (
                                    <Col key={book.asin}>
                                        <BookCard
                                            book={book}
                                            rating={ratings?.[book.asin]}
                                            showRating={ratings !== null}
                                            onSelect={openBook}
                                        >
                                            {/* Barra in fondo alla card (children di BookCard).
                                                aria-pressed dice allo screen reader quale è acceso. */}
                                            <button
                                                type='button'
                                                className={status === 'toRead' ? 'list-toggle on' : 'list-toggle'}
                                                aria-pressed={status === 'toRead'}
                                                aria-label={t('myList.toggleToRead', { title: book.title })}
                                                onClick={() => toggle(book.asin, 'toRead')}
                                            >
                                                <span className='list-toggle-heart' aria-hidden='true'>{status === 'toRead' ? '♥' : '♡'}</span> {t('detail.toRead')}
                                            </button>
                                            <button
                                                type='button'
                                                className={status === 'read' ? 'list-toggle on' : 'list-toggle'}
                                                aria-pressed={status === 'read'}
                                                aria-label={t('myList.toggleRead', { title: book.title })}
                                                onClick={() => toggle(book.asin, 'read')}
                                            >
                                                <span aria-hidden='true'>✓</span> {t('detail.read')}
                                            </button>
                                        </BookCard>
                                    </Col>
                                );
                            })}
                        </Row>
                    )}
                </section>
            ))}
        </Container>
    );
}

export default MyList;
