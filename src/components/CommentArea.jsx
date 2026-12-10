// Componente a funzione con gli hook (prima era una classe).
import { useEffect, useState } from 'react';
import { Alert, Button, Form, ListGroup, Spinner } from 'react-bootstrap';
import { COMMENTS_URL, TOKEN, authHeaders } from '../config';
import { toStars } from '../ratings';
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

    // Senza token non si possono chiedere le recensioni. Il messaggio non va nello stato:
    // si calcola a ogni render da TOKEN, che non cambia mai.
    const tokenError = TOKEN ? null : t('reviews.tokenError');
    // Il messaggio da mostrare: prima quello del token, altrimenti quello delle richieste.
    const errorMessage = tokenError ?? fetchError;

    // GET delle recensioni: parte quando il componente compare (= componentDidMount;
    // succede anche a ogni cambio di libro, grazie alla key) e con "Riprova".
    useEffect(() => {
        if (!TOKEN) {
            // Dettaglio tecnico solo in console; l'utente vede tokenError.
            console.error('Manca VITE_API_TOKEN nel file .env (dopo averlo aggiunto, riavvia npm run dev)');
            return;
        }

        // Un controller per ogni esecuzione dell'effetto.
        const controller = new AbortController();

        // L'effetto non può essere async: la funzione async sta dentro e la chiamiamo subito.
        const getComments = async () => {
            setIsLoading(true);
            setFetchError(null);
            try {
                const response = await fetch(COMMENTS_URL + asin, {
                    headers: authHeaders,
                    signal: controller.signal,
                });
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
                headers: authHeaders,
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
            const response = await fetch(COMMENTS_URL + commentId, {
                method: 'DELETE',
                headers: authHeaders,
            });
            // Se il server non l'ha cancellata, deve restare visibile.
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            // Più veloce che rifare la GET.
            setComments((prev) => prev.filter((c) => c._id !== commentId));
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
                                {/* text-break: le email lunghe vanno a capo */}
                                <p className='mb-1 text-break'>{c.comment}</p>
                                <p className='small text-secondary mb-0 text-break'>{c.author}</p>
                            </div>
                            {/* aria-label: l'emoji da sola non dice niente a uno screen reader */}
                            <Button
                                variant='outline-secondary'
                                size='sm'
                                aria-label={t('reviews.delete', { author: c.author })}
                                onClick={() => deleteComment(c._id)}
                            >
                                ❌
                            </Button>
                        </ListGroup.Item>
                    ))}
                </ListGroup>
            )}
        </>
    );
}

export default CommentArea;
