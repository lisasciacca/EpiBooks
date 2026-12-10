// Componente a funzione con gli hook (prima era una classe).
import fantasy from '../data/fantasy.json'
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, Button, Col, Form, InputGroup, Row } from 'react-bootstrap';
import BookCard from './BookCard';
import RecentlyViewed from './RecentlyViewed';
import { useSettings } from '../settings/SettingsContext';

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

// ratings arriva da App: { asin: { average, count } }, oppure null finché le recensioni non sono arrivate.
// getStatus(asin) dice se il libro è nella tua lista ('read', 'toRead' o null).
// view, onViewChange e scrollPositionRef arrivano da App: filtri, card visibili e posizione dello scorrimento
// vivono lì, perché Catalog viene smontato quando si apre un libro e il suo stato andrebbe perso.
function Catalog({ ratings, getStatus, view, onViewChange, scrollPositionRef }) {
    const { t, a11y } = useSettings();
    // Riferimento al campo di ricerca: "Torna su" ci riporta il focus.
    const searchRef = useRef(null);
    // order: 'title' | 'stars-desc' | 'stars-asc'; show: 'all' | 'no-read' | 'not-in-list'
    const { order, search, show } = view;
    // Quante card mostrare: null vuol dire "la prima pagina", 12 o 24 a seconda dello schermo.
    const visibleCount = view.visibleCount ?? getPageSize();
    // Libri visti di recente (asin), letti dal localStorage al primo render.
    const [recent, setRecent] = useState(loadRecent);
    // useNavigate restituisce una funzione che cambia pagina dal codice (come un Link, ma dopo un clic).
    const navigate = useNavigate();

    // Passata alle BookCard come onSelect: la card la chiama con il suo asin.
    const selectBook = (asin) => {
        // In cima ai visti di recente: tolto l'eventuale doppione, tagliato a MAX_RECENT, poi salvato.
        const next = [asin, ...recent.filter((a) => a !== asin)].slice(0, MAX_RECENT);
        setRecent(next);
        saveRecent(next);
        // Ci ricordiamo dove eravamo, per tornare allo stesso punto della pagina.
        scrollPositionRef.current = window.scrollY;
        navigate(`/libro/${asin}`);
    };

    // Torna in cima alla pagina: scorrimento morbido, immediato con "riduci movimento" o con la modalità accessibilità.
    // Poi il focus va sul campo di ricerca (preventScroll: senza far saltare di nuovo la pagina),
    // così chi usa la tastiera ricomincia dall'inizio del catalogo.
    const backToTop = () => {
        const reduceMotion = a11y || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        searchRef.current?.focus({ preventScroll: true });
    };

    const clearRecent = () => {
        setRecent([]);
        saveRecent([]);
    };

    // Media di un libro, o null se non ha recensioni (o non sono ancora arrivate).
    const averageOf = (asin) => ratings?.[asin]?.average ?? null;
    // Da asin a libri completi; filter(Boolean) scarta eventuali asin non più presenti nel catalogo.
    const recentBooks = recent.map((asin) => fantasy.find((book) => book.asin === asin)).filter(Boolean);

    // Quando cambiano i filtri si riparte dalla prima "pagina" di card (visibleCount: null).
    // Il reset sta negli handler (non in un useEffect): cambiano insieme filtro e conteggio.
    // Tornando al catalogo si riparte dal punto in cui si era (salvato in selectBook).
    useEffect(() => {
        window.scrollTo(0, scrollPositionRef.current);
    }, [scrollPositionRef]);

    // filter e toSorted restituiscono array nuovi: fantasy non viene modificato.
    const books = fantasy
        // includes('') è sempre true: con la ricerca vuota passano tutti.
        .filter((book) => book.title.toLowerCase().includes(search.toLowerCase()))
        // "Mostra": nasconde i libri in base alla tua lista.
        .filter((book) => {
            const status = getStatus(book.asin);
            if (show === 'no-read') return status !== 'read';
            if (show === 'not-in-list') return status === null;
            return true; // 'all'
        })
        .toSorted((a, b) => {
            // localeCompare per le stringhe, la sottrazione per i numeri.
            if (order === 'title') return a.title.localeCompare(b.title);
            const avgA = averageOf(a.asin);
            const avgB = averageOf(b.asin);
            // I libri senza recensioni vanno sempre in fondo; tra loro, in ordine di titolo.
            if (avgA === null && avgB === null) return a.title.localeCompare(b.title);
            if (avgA === null) return 1;
            if (avgB === null) return -1;
            // A parità di media, vince il titolo.
            const diff = order === 'stars-desc' ? avgB - avgA : avgA - avgB;
            return diff || a.title.localeCompare(b.title);
        });

    return (
        <section className='mt-4'>
            {/* Barra dei filtri fissa in cima (sticky-top), compatta: una riga su desktop.
                bg-body (lo sfondo del tema) copre le card che scorrono sotto;
                filters-bar (App.css) la allarga per coprire anche l'ombra della card selezionata. */}
            <div className='filters-bar sticky-top bg-body py-2 mb-4'>
                {/* Desktop: ricerca (spazio restante), "Mostra" e ordinamento affiancati.
                    Da 576px: ricerca sopra, "Mostra" e ordinamento sotto. Telefono: uno sotto l'altro. */}
                <Row className='g-2 align-items-center mb-1'>
                    <Col xs={12} lg>
                        {/* Label nascosta ma letta dallo screen reader; controlId la collega al campo */}
                        <Form.Group controlId='search'>
                            <Form.Label visuallyHidden>{t('catalog.searchLabel')}</Form.Label>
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
                                    ref={searchRef}
                                    className='bar-input'
                                    type='search'
                                    placeholder={t('catalog.searchPlaceholder')}
                                    value={search}
                                    onChange={(e) => onViewChange({ search: e.target.value, visibleCount: null })}
                                />
                            </InputGroup>
                        </Form.Group>
                    </Col>

                    <Col xs={12} sm={4} lg='auto'>
                        {/* Label visibile accanto alla select, come "Ordina per"; controlId la collega al campo */}
                        <Form.Group controlId='show' className='d-flex align-items-center gap-2'>
                            <Form.Label className='small text-secondary text-nowrap mb-0'>{t('catalog.show')}</Form.Label>
                            <Form.Select
                                size='sm'
                                className='bar-input'
                                value={show}
                                onChange={(e) => onViewChange({ show: e.target.value, visibleCount: null })}
                            >
                                <option value='all'>{t('catalog.showAll')}</option>
                                <option value='no-read'>{t('catalog.showNoRead')}</option>
                                <option value='not-in-list'>{t('catalog.showNotInList')}</option>
                            </Form.Select>
                        </Form.Group>
                    </Col>

                    <Col xs={12} sm={8} lg='auto'>
                        {/* Ordinamento: <button> veri con l'aspetto di link (sort-link in App.css).
                            L'attivo è bianco e sottolineato di rosso; aria-pressed lo dice allo screen reader.
                            role='group' + aria-labelledby: i tre pulsanti sono letti come il gruppo "Ordina per". */}
                        <div className='d-flex align-items-center gap-3 small' role='group' aria-labelledby='sort-label'>
                            <span id='sort-label' className='text-secondary'>{t('catalog.sortBy')}</span>
                            <button
                                type='button'
                                className={order === 'title' ? 'sort-link active' : 'sort-link'}
                                aria-pressed={order === 'title'}
                                onClick={() => onViewChange({ order: 'title', visibleCount: null })}
                            >
                                {t('catalog.sortTitle')}
                            </button>
                            <button
                                type='button'
                                className={order === 'stars-desc' ? 'sort-link active' : 'sort-link'}
                                aria-pressed={order === 'stars-desc'}
                                onClick={() => onViewChange({ order: 'stars-desc', visibleCount: null })}
                            >
                                {t('catalog.sortStarsDesc')}
                            </button>
                            <button
                                type='button'
                                className={order === 'stars-asc' ? 'sort-link active' : 'sort-link'}
                                aria-pressed={order === 'stars-asc'}
                                onClick={() => onViewChange({ order: 'stars-asc', visibleCount: null })}
                            >
                                {t('catalog.sortStarsAsc')}
                            </button>
                        </div>
                    </Col>

                    {/* "Torna su": solo su computer (d-lg-block) e solo dopo aver cliccato "Mostra altri",
                        cioè quando si vedono più card della prima "pagina" da 24. Sta nella barra fissa,
                        quindi si raggiunge da qualsiasi punto del catalogo. */}
                    {visibleCount > 24 && (
                        <Col lg='auto' className='d-none d-lg-block'>
                            <button type='button' className='sort-link back-to-top small' onClick={backToTop}>
                                {t('catalog.backToTop')}
                            </button>
                        </Col>
                    )}
                </Row>

                {/* Contatore a sinistra, indicazione a destra */}
                <div className='d-flex justify-content-between flex-wrap column-gap-3 small text-secondary'>
                    <p className='mb-0'>{t('catalog.found', { count: books.length })}</p>
                    <p className='mb-0'>{t('catalog.hint')}</p>
                </div>
            </div>

            {books.length === 0 ? (
                <Alert variant='info' className='d-flex justify-content-between align-items-center flex-wrap gap-2'>
                    <span>{t('catalog.empty')}</span>
                    <Button variant='outline-light' size='sm' onClick={() => onViewChange({ search: '', show: 'all', visibleCount: null })}>
                        {t('catalog.reset')}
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
                                    rating={ratings?.[book.asin]}
                                    showRating={ratings !== null}
                                    status={getStatus(book.asin)}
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
                                {t('catalog.shown', { shown: visibleCount, total: books.length })}
                            </p>
                            <button
                                type='button'
                                className='sort-link active'
                                onClick={() => onViewChange({ visibleCount: visibleCount + getPageSize() })}
                            >
                                {t('catalog.more')}
                            </button>
                        </div>
                    )}
                </>
            )}

            <RecentlyViewed books={recentBooks} onSelect={selectBook} onClear={clearRecent} getStatus={getStatus} />
        </section>
    );
}

export default Catalog;
