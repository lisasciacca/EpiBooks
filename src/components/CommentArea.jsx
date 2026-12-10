// Componente a funzione con gli hook (prima era una classe).
import { useEffect, useState } from 'react';
import { Alert, Button, Form, ListGroup, Spinner } from 'react-bootstrap';
import { COMMENTS_URL, jsonHeaders } from '../config';
import { toStars } from '../ratings';
import { loadMyReviews, saveMyReviews } from '../myReviews';
import { useSettings } from '../settings/SettingsContext';
import Loading from './Loading';
import ErrorAlert from './ErrorAlert';

// Recensioni di un libro: lettura, aggiunta ed eliminazione. Sta nella pagina del libro.
// BookDetail usa key={asin}: quando cambi libro React ricrea il componente da zero,
// quindi lista, form e conferma ripartono puliti senza bisogno di un effetto di reset.
// onLoaded, onAdded e onDeleted avvisano App, che aggiorna la media delle stelle.
function CommentArea({ asin, onLoaded, onAdded, onDeleted }) {
    const { t } = useSettings();
    const [comments, setComments] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [fetchError, setFetchError] = useState(null);
    const [comment, setComment] = useState('');
    const [rate, setRate] = useState('5'); // stringa, come ogni valore di una select
    const [isSending, setIsSending] = useState(false);
    const [successMessage, setSuccessMessage] = useState(null);
    // Contatore per "Riprova": cambiandolo, l'effetto della GET riparte.
    const [reloadCount, setReloadCount] = useState(0);
    // _id delle recensioni scritte da questo browser, letti dal localStorage al primo render.
    const [myReviews, setMyReviews] = useState(loadMyReviews);

    // Il token ora sta sul server: se manca, la funzione risponde 503 e fetchError vale 'no-token'.
    // Il testo si traduce qui, a ogni render, così segue la lingua scelta.
    const errorMessage = fetchError === 'no-token' ? t('reviews.tokenError') : fetchError;

    // GET delle recensioni: parte quando il componente compare (= componentDidMount;
    // succede anche a ogni cambio di libro, grazie alla key) e con "Riprova".
    useEffect(() => {
        // Un controller per ogni esecuzione dell'effetto.
        const controller = new AbortController();

        // L'effetto non può essere async: la funzione async sta dentro e la chiamiamo subito.
        const getComments = async () => {
            setIsLoading(true);
            setFetchError(null);
            try {
                const response = await fetch(`${COMMENTS_URL}/${asin}`, { signal: controller.signal });
                // 503: alla funzione manca il token (dettaglio tecnico solo in console).
                if (response.status === 503) {
                    console.error('Manca STRIVE_TOKEN tra le variabili d\'ambiente (file .env in locale, pannello di Netlify online)');
                    throw new Error('no-token');
                }
                // fetch non va in errore per un 404 o un 401: lo lanciamo noi.
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const data = await response.json();
                setComments(data);
                // Le stesse recensioni vanno ad App per la media: così media e lista coincidono.
                onLoaded(asin, data);
            } catch (err) {
                // Richiesta annullata da noi: non è un errore da mostrare.
                if (err.name === 'AbortError') return;
                setFetchError(err.message);
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        };

        getComments();

        // Pulizia: annulla la richiesta precedente o quella in corso se il componente sparisce
        // (= componentWillUnmount). Così non arrivano recensioni del libro sbagliato.
        return () => controller.abort();
    }, [asin, reloadCount, onLoaded]);

    // POST: salva una nuova recensione.
    const addComment = async (e) => {
        e.preventDefault();

        setIsSending(true);
        setFetchError(null);
        setSuccessMessage(null);
        try {
            const response = await fetch(COMMENTS_URL, {
                method: 'POST',
                headers: jsonHeaders,
                // Campi chiesti dall'API; elementId è il libro selezionato in questo momento.
                body: JSON.stringify({
                    comment,
                    rate: Number(rate),
                    elementId: asin,
                }),
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            // Salviamo la recensione restituita dal server, che ha l'_id.
            const saved = await response.json();
            // Forma con prev: il nuovo array dipende da quello vecchio.
            setComments((prev) => [...prev, saved]);
            // La nuova recensione è "tua": si potrà eliminare.
            const nextMine = [...myReviews, saved._id];
            setMyReviews(nextMine);
            saveMyReviews(nextMine);
            onAdded(saved);
            setComment('');
            setRate('5');
            setSuccessMessage(t('reviews.added'));
        } catch (err) {
            setFetchError(err.message);
        } finally {
            setIsSending(false);
        }
    };

    // DELETE: elimina una recensione dato il suo _id.
    const deleteComment = async (commentId) => {
        // L'API è condivisa con tutta la classe: meglio chiedere conferma.
        if (!window.confirm(t('reviews.confirmDelete'))) return;

        setFetchError(null);
        setSuccessMessage(null);
        try {
            const response = await fetch(`${COMMENTS_URL}/${commentId}`, {
                method: 'DELETE',
            });
            // Se il server non l'ha cancellata, deve restare visibile.
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            // Più veloce che rifare la GET.
            setComments((prev) => prev.filter((c) => c._id !== commentId));
            const nextMine = myReviews.filter((id) => id !== commentId);
            setMyReviews(nextMine);
            saveMyReviews(nextMine);
            onDeleted(commentId);
        } catch (err) {
            setFetchError(err.message);
        }
    };

    return (
        <>
            {/* Form in un riquadro (review-form in App.css), sopra la lista */}
            <Form onSubmit={addComment} className='review-form d-flex flex-wrap align-items-center gap-3 p-3 rounded mb-4'>
                <Form.Group controlId='comment' className='flex-grow-1'>
                    <Form.Label visuallyHidden>{t('reviews.yourReview')}</Form.Label>
                    <Form.Control
                        size='sm'
                        className='bar-input'
                        required
                        placeholder={t('reviews.placeholder')}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                </Form.Group>

                {/* Valutazione: radio nascosti con le stelle come etichette.
                    Funzionano con mouse, Tab e frecce; lo screen reader legge "3 su 5". */}
                <fieldset className='star-rating'>
                    <legend className='visually-hidden'>{t('reviews.rating')}</legend>
                    {[1, 2, 3, 4, 5].map((n) => (
                        <label key={n} className={Number(rate) >= n ? 'star on' : 'star'}>
                            <input
                                type='radio'
                                name='rate'
                                value={n}
                                className='visually-hidden'
                                checked={Number(rate) === n}
                                onChange={(e) => setRate(e.target.value)}
                            />
                            <span aria-hidden='true'>★</span>
                            <span className='visually-hidden'>{t('reviews.starOf', { n })}</span>
                        </label>
                    ))}
                </fieldset>

                {/* Disabilitato durante l'invio (niente doppi invii) o se il campo è vuoto o solo spazi */}
                <Button type='submit' size='sm' variant='light' disabled={isSending || comment.trim() === ''}>
                    {isSending ? (
                        <>
                            <Spinner animation='border' size='sm' role='status' className='me-2' />
                            {t('reviews.sending')}
                        </>
                    ) : (
                        t('reviews.send')
                    )}
                </Button>
            </Form>

            {isLoading && <Loading />}

            {/* "Riprova" arriva a ErrorAlert come children */}
            {errorMessage && (
                <ErrorAlert message={errorMessage}>
                    <Button variant='outline-danger' size='sm' onClick={() => setReloadCount((count) => count + 1)}>
                        {t('reviews.retry')}
                    </Button>
                </ErrorAlert>
            )}

            {successMessage && (
                <Alert variant='success' dismissible onClose={() => setSuccessMessage(null)}>
                    {successMessage}
                </Alert>
            )}

            {!isLoading && !errorMessage && comments.length === 0 && (
                <p className='small text-secondary'>{t('reviews.empty')}</p>
            )}

            {comments.length > 0 && (
                <ListGroup variant='flush'>
                    {comments.map((c) => (
                        <ListGroup.Item
                            key={c._id}
                            className='d-flex justify-content-between align-items-start gap-2 px-0 bg-transparent'
                        >
                            <div>
                                {/* Stelle piene e vuote; aria-label perché lo screen reader legga "4 stelle su 5" */}
                                <span className='review-stars' role='img' aria-label={t('reviews.stars', { n: toStars(c.rate), count: toStars(c.rate) })}>
                                    {'★'.repeat(toStars(c.rate))}{'☆'.repeat(5 - toStars(c.rate))}
                                </span>
                                <p className='mb-1 text-break'>{c.comment}</p>
                                {/* Niente email: dal sito le recensioni partono tutte dal token del progetto,
                                    quindi l'autore sarebbe sempre la stessa email, visibile a chiunque. */}
                                <p className='small text-secondary mb-0'>
                                    {myReviews.includes(c._id) ? t('reviews.mine') : t('reviews.reader')}
                                </p>
                            </div>
                            {/* Elimina solo sulle recensioni scritte da questo browser.
                                aria-label: l'emoji da sola non dice niente a uno screen reader */}
                            {myReviews.includes(c._id) && (
                                <Button
                                    variant='outline-secondary'
                                    size='sm'
                                    className='review-delete'
                                    aria-label={t('reviews.delete')}
                                    onClick={() => deleteComment(c._id)}
                                >
                                    ❌
                                </Button>
                            )}
                        </ListGroup.Item>
                    ))}
                </ListGroup>
            )}
        </>
    );
}

export default CommentArea;
