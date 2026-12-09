// Componente a funzione con gli hook (prima era una classe).
import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, ListGroup, Modal, Row, Spinner } from 'react-bootstrap';
import { COMMENTS_URL, TOKEN, authHeaders } from '../config';
import Loading from './Loading';
import ErrorAlert from './ErrorAlert';

// Recensioni di un libro: lettura, aggiunta ed eliminazione.
// asin è il libro selezionato; book serve per la copertina.
// Sta dentro la Modal di Catalog e restituisce il suo corpo (Modal.Body) e il piede (Modal.Footer):
// così il form, nel piede, condivide lo stato con il resto del componente.
// Catalog usa key={selected}: quando cambi libro React ricrea il componente da zero,
// quindi lista, form e conferma ripartono puliti senza bisogno di un effetto di reset.
// Voto sicuro tra 0 e 5: l'API è condivisa e un valore strano farebbe andare in errore repeat().
const toStars = (rate) => Math.min(5, Math.max(0, Math.round(Number(rate)) || 0));

function CommentArea({ asin, book }) {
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
    const tokenError = TOKEN ? null : 'le recensioni non sono disponibili al momento. Riprova più tardi.';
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
                setComments(await response.json());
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
    }, [asin, reloadCount]);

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
            setComment('');
            setRate('5');
            setSuccessMessage('Recensione aggiunta!');
        } catch (err) {
            setFetchError(err.message);
        } finally {
            setIsSending(false);
        }
    };

    // DELETE: elimina una recensione dato il suo _id.
    const deleteComment = async (commentId) => {
        // L'API è condivisa con tutta la classe: meglio chiedere conferma.
        if (!window.confirm('Vuoi davvero eliminare questa recensione?')) return;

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
        } catch (err) {
            setFetchError(err.message);
        }
    };

    return (
        <>
            {/* Corpo: scorre (la Modal è scrollable). Recensioni a sinistra, copertina a destra. */}
            <Modal.Body>
                <Row className='g-4'>
                    <Col md={8}>
                        {isLoading && <Loading />}

                        {/* "Riprova" arriva a ErrorAlert come children */}
                        {errorMessage && (
                            <ErrorAlert message={errorMessage}>
                                <Button variant='outline-danger' size='sm' onClick={() => setReloadCount((count) => count + 1)}>
                                    Riprova
                                </Button>
                            </ErrorAlert>
                        )}

                        {successMessage && (
                            <Alert variant='success' dismissible onClose={() => setSuccessMessage(null)}>
                                {successMessage}
                            </Alert>
                        )}

                        {!isLoading && !errorMessage && comments.length === 0 && (
                            <p className='small text-secondary'>Nessuna recensione per questo libro. Scrivi la prima!</p>
                        )}

                        {comments.length > 0 && (
                            <ListGroup variant='flush'>
                                {comments.map((c) => (
                                    <ListGroup.Item
                                        key={c._id}
                                        className='d-flex justify-content-between align-items-start gap-2 px-0'
                                    >
                                        <div>
                                            {/* Stelle piene e vuote; aria-label perché lo screen reader legga "4 stelle su 5" */}
                                            <span className='review-stars' role='img' aria-label={`${toStars(c.rate)} stelle su 5`}>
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
                                            aria-label={`Elimina la recensione di ${c.author}`}
                                            onClick={() => deleteComment(c._id)}
                                        >
                                            ❌
                                        </Button>
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                        )}
                    </Col>

                    {/* Copertina solo da tablet in su: su mobile lo spazio è poco e il titolo è già nell'intestazione */}
                    <Col md={4} className='d-none d-md-block'>
                        <img src={book?.img} alt={book?.title} className='img-fluid rounded' />
                    </Col>
                </Row>
            </Modal.Body>

            {/* Piede fisso: resta visibile mentre il corpo scorre */}
            <Modal.Footer className='review-footer'>
                <Form onSubmit={addComment} className='d-flex flex-wrap align-items-center gap-3 w-100'>
                    <Form.Group controlId='comment' className='flex-grow-1'>
                        <Form.Label visuallyHidden>La tua recensione</Form.Label>
                        <Form.Control
                            size='sm'
                            className='bar-input'
                            required
                            placeholder='Scrivi una recensione…'
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                        />
                    </Form.Group>

                    {/* Valutazione: radio nascosti con le stelle come etichette.
                        Funzionano con mouse, Tab e frecce; lo screen reader legge "3 su 5". */}
                    <fieldset className='star-rating'>
                        <legend className='visually-hidden'>Valutazione</legend>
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
                                <span className='visually-hidden'>{n} su 5</span>
                            </label>
                        ))}
                    </fieldset>

                    {/* Disabilitato durante l'invio (niente doppi invii) o se il campo è vuoto o solo spazi */}
                    <Button type='submit' size='sm' variant='light' disabled={isSending || comment.trim() === ''}>
                        {isSending ? (
                            <>
                                <Spinner animation='border' size='sm' role='status' className='me-2' />
                                Invio in corso...
                            </>
                        ) : (
                            'Invia'
                        )}
                    </Button>
                </Form>
            </Modal.Footer>
        </>
    );
}

export default CommentArea;
