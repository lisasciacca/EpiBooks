import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Col, Row } from 'react-bootstrap';
import fantasy from '../data/fantasy.json';
import { BOOKS_URL, GOOGLE_KEY } from '../config';
import StarRating from './StarRating';
import CommentArea from './CommentArea';
import Loading from './Loading';

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });

// Pagina del libro: copertina, prezzo, dati da Google Books, media delle stelle e recensioni.
// ratings, onLoaded, onAdded e onDeleted arrivano da App (le medie di tutti i libri).
function BookDetail({ ratings, onLoaded, onAdded, onDeleted }) {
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
                <h1 className='font-fantasy fs-3'>Libro non trovato</h1>
                <Link to='/' className='sort-link active'>← Torna al catalogo</Link>
            </div>
        );
    }

    // Descrizione divisa in paragrafi dove Google va a capo.
    const paragraphs = info?.description ? info.description.split('\n').filter((p) => p.trim() !== '') : [];

    return (
        <article>
            {/* Link: cambia pagina senza ricaricare il sito */}
            <Link to='/' className='sort-link small'>← Torna al catalogo</Link>

            <Row className='g-4 mt-1'>
                <Col xs={7} sm={5} md={4} lg={3} className='mx-auto mx-sm-0'>
                    <img src={book.img} alt={`Copertina di ${book.title}`} className='img-fluid rounded shadow' />
                </Col>

                <Col sm={7} md={8} lg={9}>
                    <h1 className='font-fantasy fs-2'>{book.title}</h1>
                    {info?.authors && <p className='text-secondary fs-5 mb-2'>di {info.authors.join(', ')}</p>}

                    {/* Stelle solo quando le recensioni sono arrivate */}
                    {ratings && <StarRating rating={ratings[asin]} />}

                    <p className='fs-4 my-3'>
                        {euro.format(book.price)} <span className='small text-secondary'>prezzo di copertina</span>
                    </p>

                    {/* Lista di descrizione: termine (dt) e valore (dd). Solo i dati che Google ha restituito. */}
                    <dl className='book-facts small'>
                        <dt>Genere</dt>
                        <dd className='text-capitalize'>{book.category}</dd>
                        {info?.publisher && (<><dt>Editore</dt><dd>{info.publisher}</dd></>)}
                        {info?.publishedDate && (<><dt>Anno</dt><dd>{info.publishedDate.slice(0, 4)}</dd></>)}
                        {info?.pageCount > 0 && (<><dt>Pagine</dt><dd>{info.pageCount}</dd></>)}
                    </dl>

                    <h2 className='font-fantasy fs-5 mt-4'>Descrizione</h2>
                    {isLoading && <Loading />}
                    {!isLoading && paragraphs.length === 0 && (
                        <p className='text-secondary'>Descrizione non disponibile.</p>
                    )}
                    {paragraphs.map((p, index) => (
                        <p key={index}>{p}</p>
                    ))}
                </Col>
            </Row>

            <section className='mt-5' aria-labelledby='reviews-title'>
                <h2 id='reviews-title' className='font-fantasy fs-4 mb-3'>Recensioni</h2>
                {/* key={asin}: cambiando libro CommentArea riparte da zero */}
                <CommentArea key={asin} asin={asin} onLoaded={onLoaded} onAdded={onAdded} onDeleted={onDeleted} />
            </section>
        </article>
    );
}

export default BookDetail;
