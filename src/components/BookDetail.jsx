import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Button, Col, Row } from 'react-bootstrap';
import fantasy from '../data/fantasy.json';
import { BOOKS_URL, GOOGLE_KEY } from '../config';
import StarRating from './StarRating';
import CommentArea from './CommentArea';
import Loading from './Loading';
import { useSettings } from '../settings/SettingsContext';

// Pagina del libro: copertina, prezzo, dati da Google Books, media delle stelle e recensioni.
// ratings, onLoaded, onAdded e onDeleted arrivano da App (le medie di tutti i libri);
// getStatus e onStatusChange leggono e cambiano la tua lista.
function BookDetail({ ratings, getStatus, onStatusChange, onLoaded, onAdded, onDeleted }) {
    const { t, locale } = useSettings();
    // Prezzo in euro nel formato della lingua: 12,99 € in italiano, €12.99 in inglese.
    const euro = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' });

    // useParams legge i parametri dell'indirizzo: in /libro/:asin, asin è la parte dopo /libro/.
    const { asin } = useParams();
    const book = fantasy.find((b) => b.asin === asin);

    // Dati di Google Books insieme all'asin a cui si riferiscono: { asin, info }.
    // Se l'asin salvato non è quello della pagina, i dati non sono ancora arrivati.
    // Così non serve azzerare lo stato dentro l'effetto quando si cambia libro.
    const [details, setDetails] = useState(null);
    const isLoading = details?.asin !== asin;
    const info = isLoading ? null : details.info;

    // Ogni nuovo libro si apre dall'alto, non dal punto in cui si era nel catalogo.
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [asin]);

    // GET a Google Books quando cambia il libro.
    useEffect(() => {
        if (!book) return;

        const controller = new AbortController();

        const getDetails = async () => {
            try {
                const url = BOOKS_URL + asin + (GOOGLE_KEY ? `&key=${GOOGLE_KEY}` : '');
                const response = await fetch(url, { signal: controller.signal });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const data = await response.json();
                // items manca se Google non conosce quell'ISBN.
                setDetails({ asin, info: data.items?.[0]?.volumeInfo ?? null });
            } catch (err) {
                if (err.name === 'AbortError') return;
                // I dati extra non sono indispensabili: errore in console, in pagina "non disponibile".
                console.error('Google Books:', err.message);
                setDetails({ asin, info: null });
            }
        };

        getDetails();
        return () => controller.abort();
    }, [asin, book]);

    if (!book) {
        return (
            <div className='text-center py-5'>
                <h1 className='font-fantasy fs-3'>{t('detail.notFound')}</h1>
                {/* Draghetto decorativo (Vecteezy, crediti nel footer): alt="" perché il titolo dice già tutto */}
                <img src='/baby-dragon.svg' alt='' className='not-found-dragon d-block mx-auto my-4' />
                <Link to='/' className='sort-link active'>{t('common.back')}</Link>
            </div>
        );
    }

    const status = getStatus(asin);
    // Cliccando il pulsante già attivo il libro esce dalla lista (null).
    const toggleStatus = (value) => onStatusChange(asin, status === value ? null : value);

    // Descrizione divisa in paragrafi dove Google va a capo.
    const paragraphs = info?.description ? info.description.split('\n').filter((p) => p.trim() !== '') : [];

    return (
        <article>
            {/* Link: cambia pagina senza ricaricare il sito */}
            <Link to='/' className='sort-link small'>{t('common.back')}</Link>

            <Row className='g-4 mt-1'>
                <Col xs={7} sm={5} md={4} lg={3} className='mx-auto mx-sm-0'>
                    <img src={book.img} alt={t('detail.coverAlt', { title: book.title })} className='img-fluid rounded shadow' />
                </Col>

                <Col sm={7} md={8} lg={9}>
                    <h1 className='font-fantasy fs-2'>{book.title}</h1>
                    {info?.authors && <p className='text-secondary fs-5 mb-2'>{t('detail.by', { authors: info.authors.join(', ') })}</p>}

                    {/* Stelle solo quando le recensioni sono arrivate */}
                    {ratings && <StarRating rating={ratings[asin]} />}

                    <p className='fs-4 my-3'>
                        {euro.format(book.price)} <span className='small text-secondary'>{t('detail.coverPrice')}</span>
                    </p>

                    {/* La tua lista: aria-pressed dice allo screen reader quale pulsante è attivo */}
                    <div className='d-flex flex-wrap gap-2 mb-4' role='group' aria-label={t('detail.listGroup')}>
                        <Button
                            size='sm'
                            variant={status === 'toRead' ? 'danger' : 'outline-light'}
                            aria-pressed={status === 'toRead'}
                            onClick={() => toggleStatus('toRead')}
                        >
                            <span aria-hidden='true'>{status === 'toRead' ? '♥' : '♡'}</span> {t('detail.toRead')}
                        </Button>
                        <Button
                            size='sm'
                            variant={status === 'read' ? 'light' : 'outline-light'}
                            aria-pressed={status === 'read'}
                            onClick={() => toggleStatus('read')}
                        >
                            <span aria-hidden='true'>✓</span> {t('detail.read')}
                        </Button>
                    </div>

                    {/* Lista di descrizione: termine (dt) e valore (dd). Solo i dati che Google ha restituito. */}
                    <dl className='book-facts small'>
                        <dt>{t('detail.genre')}</dt>
                        <dd className='text-capitalize'>{book.category}</dd>
                        {info?.publisher && (<><dt>{t('detail.publisher')}</dt><dd>{info.publisher}</dd></>)}
                        {info?.publishedDate && (<><dt>{t('detail.year')}</dt><dd>{info.publishedDate.slice(0, 4)}</dd></>)}
                        {info?.pageCount > 0 && (<><dt>{t('detail.pages')}</dt><dd>{info.pageCount}</dd></>)}
                    </dl>

                    <h2 className='font-fantasy fs-5 mt-4'>{t('detail.description')}</h2>
                    {isLoading && <Loading />}
                    {!isLoading && paragraphs.length === 0 && (
                        <p className='text-secondary'>{t('detail.noDescription')}</p>
                    )}
                    {paragraphs.map((p, index) => (
                        <p key={index}>{p}</p>
                    ))}
                </Col>
            </Row>

            <section className='mt-5' aria-labelledby='reviews-title'>
                <h2 id='reviews-title' className='font-fantasy fs-4 mb-3'>{t('detail.reviews')}</h2>
                {/* key={asin}: cambiando libro CommentArea riparte da zero */}
                <CommentArea key={asin} asin={asin} onLoaded={onLoaded} onAdded={onAdded} onDeleted={onDeleted} />
            </section>
        </article>
    );
}

export default BookDetail;
