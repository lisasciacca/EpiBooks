// Componente a funzione con gli hook (prima era una classe).
import fantasy from '../data/fantasy.json'
import { useState } from 'react';
import { Alert, Button, Col, Form, InputGroup, Modal, Row } from 'react-bootstrap';
import BookCard from './BookCard';
import CommentArea from './CommentArea';
import RecentlyViewed from './RecentlyViewed';

// Card mostrate all'inizio e aggiunte a ogni "Mostra altri": 12 su mobile (sotto 768px), 24 sugli schermi più grandi.
// Si legge la larghezza al momento del clic, quindi non serve ascoltare il resize.
const getPageSize = () => (window.innerWidth < 768 ? 12 : 24);

// "Visti di recente": al massimo 6 libri, salvati nel localStorage come lista di asin.
const RECENT_KEY = 'epibooks-recent';
const MAX_RECENT = 6;

// try/catch: il localStorage può essere bloccato o contenere un dato rovinato.
const loadRecent = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(RECENT_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
};

const saveRecent = (list) => {
    try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    } catch {
        // Se non si può salvare, la lista funziona lo stesso fino al ricaricamento.
    }
};

function Catalog() {
    const [order, setOrder] = useState('title'); // 'title' | 'asc' | 'desc'
    const [search, setSearch] = useState('');
    const [maxPrice, setMaxPrice] = useState(''); // '' = nessun limite
    // Stato elevato: serve sia alle card sia alle recensioni.
    const [selected, setSelected] = useState(null);
    // Quante card mostrare; la funzione passata a useState gira solo al primo render.
    const [visibleCount, setVisibleCount] = useState(getPageSize);
    // Libri visti di recente (asin), letti dal localStorage al primo render.
    const [recent, setRecent] = useState(loadRecent);
    const [showReviews, setShowReviews] = useState(false); // modale delle recensioni aperta

    // Passata alle BookCard come onSelect: la card la chiama con il suo asin.
    const selectBook = (asin) => {
        setSelected(asin);
        setShowReviews(true);
        // In cima ai visti di recente: tolto l'eventuale doppione, tagliato a MAX_RECENT, poi salvato.
        const next = [asin, ...recent.filter((a) => a !== asin)].slice(0, MAX_RECENT);
        setRecent(next);
        saveRecent(next);
    };

    const clearRecent = () => {
        setRecent([]);
        saveRecent([]);
    };

    const selectedBook = fantasy.find((book) => book.asin === selected);
    // Da asin a libri completi; filter(Boolean) scarta eventuali asin non più presenti nel catalogo.
    const recentBooks = recent.map((asin) => fantasy.find((book) => book.asin === asin)).filter(Boolean);

    // Quando cambiano i filtri si riparte dalla prima "pagina" di card.
    // Il reset sta negli handler (non in un useEffect): cambiano insieme filtro e conteggio.
    const resetVisible = () => setVisibleCount(getPageSize());

    // filter e toSorted restituiscono array nuovi: fantasy non viene modificato.
    const books = fantasy
        // includes('') è sempre true: con la ricerca vuota passano tutti.
        .filter((book) => book.title.toLowerCase().includes(search.toLowerCase()))
        // Number() perché il valore della select è una stringa.
        .filter((book) => maxPrice === '' || book.price <= Number(maxPrice))
        .toSorted((a, b) => {
            // localeCompare per le stringhe, la sottrazione per i numeri.
            if (order === 'title') return a.title.localeCompare(b.title);
            if (order === 'asc') return a.price - b.price;
            return b.price - a.price;
        });

    return (
        <section className='mt-4'>
            {/* Barra dei filtri fissa in cima (sticky-top), compatta: una riga su desktop.
                bg-body (lo sfondo del tema) copre le card che scorrono sotto;
                filters-bar (App.css) la allarga per coprire anche l'ombra della card selezionata. */}
            <div className='filters-bar sticky-top bg-body py-2 mb-4'>
                {/* Desktop: ricerca (spazio restante), prezzo e ordinamento affiancati.
                    Da 576px: ricerca sopra, prezzo e ordinamento sotto. Telefono: uno sotto l'altro. */}
                <Row className='g-2 align-items-center mb-1'>
                    <Col xs={12} lg>
                        {/* Label nascosta ma letta dallo screen reader; controlId la collega al campo */}
                        <Form.Group controlId='search'>
                            <Form.Label visuallyHidden>Cerca un libro</Form.Label>
                            {/* bar-search (App.css): campo minimale, solo una linea sotto che diventa rossa al focus */}
                            <InputGroup size='sm' className='bar-search'>
                                {/* Lente decorativa: aria-hidden la nasconde allo screen reader */}
                                <InputGroup.Text aria-hidden='true'>
                                    <svg width='14' height='14' viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='2'>
                                        <circle cx='7' cy='7' r='5' />
                                        <path d='M11 11l4 4' strokeLinecap='round' />
                                    </svg>
                                </InputGroup.Text>
                                {/* Input controllato: value dallo stato, onChange lo aggiorna */}
                                <Form.Control
                                    className='bar-input'
                                    type='search'
                                    placeholder='Cerca un libro…'
                                    value={search}
                                    onChange={(e) => { setSearch(e.target.value); resetVisible(); }}
                                />
                            </InputGroup>
                        </Form.Group>
                    </Col>

                    <Col xs={12} sm={4} lg='auto'>
                        <Form.Group controlId='maxPrice'>
                            <Form.Label visuallyHidden>Prezzo massimo</Form.Label>
                            <Form.Select
                                size='sm'
                                className='bar-input'
                                value={maxPrice}
                                onChange={(e) => { setMaxPrice(e.target.value); resetVisible(); }}
                            >
                                <option value=''>Prezzo: tutti</option>
                                <option value='10'>Fino a 10 €</option>
                                <option value='15'>Fino a 15 €</option>
                                <option value='20'>Fino a 20 €</option>
                            </Form.Select>
                        </Form.Group>
                    </Col>

                    <Col xs={12} sm={8} lg='auto'>
                        {/* Ordinamento: <button> veri con l'aspetto di link (sort-link in App.css).
                            L'attivo è bianco e sottolineato di rosso; aria-pressed lo dice allo screen reader.
                            role='group' + aria-labelledby: i tre pulsanti sono letti come il gruppo "Ordina per". */}
                        <div className='d-flex align-items-center gap-3 small' role='group' aria-labelledby='sort-label'>
                            <span id='sort-label' className='text-secondary'>Ordina per</span>
                            <button
                                type='button'
                                className={order === 'title' ? 'sort-link active' : 'sort-link'}
                                aria-pressed={order === 'title'}
                                onClick={() => { setOrder('title'); resetVisible(); }}
                            >
                                Titolo
                            </button>
                            <button
                                type='button'
                                className={order === 'asc' ? 'sort-link active' : 'sort-link'}
                                aria-pressed={order === 'asc'}
                                onClick={() => { setOrder('asc'); resetVisible(); }}
                            >
                                Prezzo ↑
                            </button>
                            <button
                                type='button'
                                className={order === 'desc' ? 'sort-link active' : 'sort-link'}
                                aria-pressed={order === 'desc'}
                                onClick={() => { setOrder('desc'); resetVisible(); }}
                            >
                                Prezzo ↓
                            </button>
                        </div>
                    </Col>
                </Row>

                {/* Contatore a sinistra, indicazione a destra */}
                <div className='d-flex justify-content-between flex-wrap column-gap-3 small text-secondary'>
                    <p className='mb-0'>{books.length} libri trovati</p>
                    <p className='mb-0'>Clicca su un libro per leggere o scrivere una recensione</p>
                </div>
            </div>

            {books.length === 0 ? (
                <Alert variant='info' className='d-flex justify-content-between align-items-center flex-wrap gap-2'>
                    <span>Nessun libro trovato con questi filtri.</span>
                    <Button variant='outline-light' size='sm' onClick={() => { setSearch(''); setMaxPrice(''); resetVisible(); }}>
                        Azzera filtri
                    </Button>
                </Alert>
            ) : (
                // Libri per riga: 2 su telefono, 3 da 576px, 4 da 768px, 5 da 992px, 6 da 1200px.
                // Le props sulla Row dicono quante colonne per riga; i Col non hanno larghezza.
                // slice mostra solo le prime visibleCount card (come filter, non modifica books).
                <>
                    <Row xs={2} sm={3} md={4} lg={5} xl={6} className='g-3'>
                        {books.slice(0, visibleCount).map((book) => (
                            <Col key={book.asin}>
                                {/* onSelect riceve la funzione, non la chiama: lo farà la card al clic */}
                                <BookCard
                                    book={book}
                                    isSelected={selected === book.asin}
                                    onSelect={selectBook}
                                />
                            </Col>
                        ))}
                    </Row>

                    {/* "Mostra altri" solo se restano libri da mostrare; ogni clic ne aggiunge un'altra "pagina".
                        Forma con la funzione: il nuovo conteggio dipende da quello vecchio. */}
                    {visibleCount < books.length && (
                        // A destra, sulla stessa riga; il pulsante usa lo stile dei link di ordinamento (sort-link)
                        <div className='d-flex justify-content-end align-items-center gap-3 small my-4'>
                            <p className='text-secondary mb-0'>
                                Mostrati {visibleCount} di {books.length}
                            </p>
                            <button
                                type='button'
                                className='sort-link active'
                                onClick={() => setVisibleCount((count) => count + getPageSize())}
                            >
                                Mostra altri ↓
                            </button>
                        </div>
                    )}
                </>
            )}

            <RecentlyViewed
                books={recentBooks}
                selected={selected}
                onSelect={selectBook}
                onClear={clearRecent}
            />

            {/* Modale delle recensioni. scrollable: scorre il corpo, la X resta in alto.
                Chiudendola CommentArea viene smontata; riaprendola ricarica le recensioni. */}
            <Modal show={showReviews} onHide={() => setShowReviews(false)} centered size='lg' scrollable>
                {/* align-items-start: X in alto anche con un titolo su due righe */}
                <Modal.Header closeButton className='align-items-start'>
                    <Modal.Title as='h2' className='fs-5'>
                        <span className='font-fantasy'>Recensioni:</span> {selectedBook?.title}
                    </Modal.Title>
                </Modal.Header>
                {/* CommentArea porta con sé il corpo (recensioni e copertina) e il piede (form) della modale */}
                {selected && <CommentArea key={selected} asin={selected} book={selectedBook} />}
            </Modal>
        </section>
    );
}

export default Catalog;
