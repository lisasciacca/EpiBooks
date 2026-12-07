// Component è la classe base dei componenti a classe di React.
import { Component } from 'react';

// Componenti di React Bootstrap: Form per il form della recensione,
// ListGroup per la lista delle recensioni, Button e Spinner per il pulsante di invio,
// Alert per il messaggio di conferma.
import { Alert, Button, Form, ListGroup, Spinner } from 'react-bootstrap';

// Le tre impostazioni dell'API, dal file config.js (export con nome, quindi tra graffe).
import { COMMENTS_URL, TOKEN, authHeaders } from '../config';

// I due componenti "di servizio": lo spinner e l'avviso d'errore.
import Loading from './Loading';
import ErrorAlert from './ErrorAlert';

// CommentArea mostra le recensioni di UN libro e permette di aggiungerne o eliminarne.
// Riceve dal padre (Catalog) una sola prop: asin, il codice del libro selezionato.
// Usa tutti e tre i metodi del ciclo di vita:
// - componentDidMount: carica le recensioni la prima volta che compare;
// - componentDidUpdate: le ricarica quando cambia il libro selezionato
//   (su desktop CommentArea resta sempre nella colonna a destra: cambia solo la prop asin);
// - componentWillUnmount: annulla la richiesta in corso se il componente sparisce
//   (per esempio quando si chiude la modale su mobile).
class CommentArea extends Component {
    // STATO: tutto ciò che cambia mentre la modale è aperta.
    state = {
        comments: [],      // le recensioni arrivate dal server (array vuoto all'inizio, così .map non dà errore)
        isLoading: false,  // true mentre aspettiamo la GET: mostra lo spinner
        fetchError: null,  // null = nessun errore; altrimenti il messaggio da mostrare
        comment: '',       // il testo scritto nel form (input controllato, capitolo 28)
        rate: '5',         // il voto scelto nella select: è una stringa, come ogni valore di una select
        isSending: false,  // true mentre la POST è in corso: disabilita il pulsante "Invia"
        successMessage: null, // messaggio verde dopo una recensione salvata (null = nessun messaggio)
    };

    // Il controller per annullare la GET in corso (capitolo 29.6). All'inizio non c'è.
    controller = null;

    // CICLO DI VITA 1: subito dopo il primo render, una volta sola.
    // È il posto giusto per la richiesta iniziale (mai dentro render()).
    componentDidMount() {
        this.getComments();
    }

    // CICLO DI VITA 2: dopo OGNI aggiornamento del componente (nuove props o nuovo stato).
    // Su desktop CommentArea non viene ricreata quando clicchi un altro libro: le arriva solo un asin diverso.
    // componentDidMount quindi non riparte, e senza questo metodo vedremmo ancora le recensioni del libro di prima.
    // prevProps contiene le props di PRIMA dell'aggiornamento: confrontandole con quelle attuali
    // reagiamo solo quando il libro è cambiato davvero.
    // Il confronto è indispensabile: getComments fa setState, setState aggiorna il componente,
    // l'aggiornamento richiama componentDidUpdate... senza il controllo sarebbe un ciclo infinito di richieste.
    componentDidUpdate(prevProps) {
        if (prevProps.asin !== this.props.asin) {
            // Ripartiamo puliti: niente recensioni, testo, voto o conferma del libro precedente.
            this.setState({ comments: [], comment: '', rate: '5', successMessage: null });
            // getComments annulla da sola l'eventuale richiesta ancora in corso per il libro di prima
            // (this.controller?.abort()): se clicchi due libri di fila, non arrivano le recensioni sbagliate.
            this.getComments();
        }
    }

    // CICLO DI VITA 3: prima che il componente venga tolto (per esempio quando si chiude la modale su mobile).
    // Se la GET è ancora in corso, la annulliamo: la risposta non servirebbe più a nessuno.
    // ?. evita l'errore se controller è ancora null.
    componentWillUnmount() {
        this.controller?.abort();
    }

    // GET: scarica le recensioni del libro.
    getComments = async () => {
        // Senza token il server risponderebbe 401 (non autorizzato): lo diciamo subito, con un messaggio chiaro.
        if (!TOKEN) {
            // Messaggio tecnico solo in console: serve a chi sviluppa, non all'utente.
            console.error('Manca VITE_API_TOKEN nel file .env (dopo averlo aggiunto, riavvia npm run dev)');
            // Messaggio comprensibile per l'utente, mostrato nell'avviso rosso (ErrorAlert aggiunge "Si è verificato un errore: ").
            this.setState({ fetchError: 'le recensioni non sono disponibili al momento. Riprova più tardi.' });
            return;
        }

        // Un controller nuovo per ogni richiesta: prima annulliamo quella vecchia, se c'è.
        this.controller?.abort();
        this.controller = new AbortController();
        const { signal } = this.controller;

        // Parte il caricamento: spinner acceso ed errore precedente cancellato.
        this.setState({ isLoading: true, fetchError: null });
        try {
            // COMMENTS_URL finisce con "/": aggiungendo l'asin otteniamo le recensioni di questo libro.
            // signal collega la fetch al controller, così abort() può fermarla.
            const response = await fetch(COMMENTS_URL + this.props.asin, {
                headers: authHeaders,
                signal,
            });
            // fetch non va in errore per un 401 o un 404: controlliamo noi e lanciamo l'errore,
            // così un solo catch raccoglie sia gli errori di rete sia quelli HTTP.
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            // Forma contratta: il JSON va direttamente nello stato.
            this.setState({ comments: await response.json() });
        } catch (err) {
            // Richiesta annullata da noi (modale chiusa): non è un errore da mostrare.
            if (err.name === 'AbortError') return;
            this.setState({ fetchError: err.message });
        } finally {
            // finally si esegue sempre, così lo spinner non resta mai acceso.
            // Se però la richiesta è stata annullata, lo stato non va più toccato.
            if (!signal.aborted) this.setState({ isLoading: false });
        }
    };

    // POST: salva una nuova recensione. Riceve l'evento submit del form.
    addComment = async (e) => {
        // Senza preventDefault il browser ricaricherebbe la pagina all'invio del form.
        e.preventDefault();

        // All'inizio di ogni invio cancelliamo errori e conferme della volta precedente.
        this.setState({ isSending: true, fetchError: null, successMessage: null });
        try {
            const response = await fetch(COMMENTS_URL, {
                method: 'POST',
                headers: authHeaders,
                // I tre campi chiesti dall'API (dal Discord del corso): comment, rate, elementId.
                // Number() perché il valore della select è una stringa ('5').
                // elementId è l'asin del libro selezionato in QUESTO momento: arriva dalla prop, che il padre
                // aggiorna a ogni clic, quindi la recensione si salva sempre sul libro giusto.
                body: JSON.stringify({
                    comment: this.state.comment,
                    rate: Number(this.state.rate),
                    elementId: this.props.asin,
                }),
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            // Nello stato mettiamo la recensione RESTITUITA dal server (con il suo _id), non quella mandata.
            const saved = await response.json();
            // Lo stato non si modifica con push: creiamo un nuovo array con lo spread.
            // Usiamo la forma con la funzione (prevState) perché il nuovo array dipende da quello vecchio.
            // Nello stesso setState svuotiamo il form, pronto per una nuova recensione,
            // e mettiamo il messaggio di conferma (come la conferma della prenotazione a lezione).
            this.setState((prevState) => ({
                comments: [...prevState.comments, saved],
                comment: '',
                rate: '5',
                successMessage: 'Recensione aggiunta!',
            }));
        } catch (err) {
            this.setState({ fetchError: err.message });
        } finally {
            // In ogni caso il pulsante torna utilizzabile.
            this.setState({ isSending: false });
        }
    };

    // DELETE: elimina una recensione. Riceve l'_id della recensione (l'id dei database delle API Strive School).
    deleteComment = async (commentId) => {
        // Chiediamo conferma prima di cancellare: l'API è condivisa con tutta la classe.
        // window.confirm mostra la finestra del browser con OK e Annulla:
        // restituisce true con OK, false con Annulla. Con Annulla usciamo senza fare niente.
        if (!window.confirm('Vuoi davvero eliminare questa recensione?')) return;

        this.setState({ fetchError: null, successMessage: null });
        try {
            const response = await fetch(COMMENTS_URL + commentId, {
                method: 'DELETE',
                headers: authHeaders,
            });
            // Controlliamo la risposta PRIMA di togliere la recensione dalla lista:
            // se il server non l'ha cancellata, deve restare visibile.
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            // Come a lezione: invece di rifare la GET (più lenta), aggiorniamo lo stato con filter,
            // tenendo tutte le recensioni tranne quella cancellata.
            this.setState((prevState) => ({
                comments: prevState.comments.filter((c) => c._id !== commentId),
            }));
        } catch (err) {
            this.setState({ fetchError: err.message });
        }
    };

    render() {
        // Destructuring dello stato: scriviamo "comments" invece di "this.state.comments".
        const { comments, isLoading, fetchError, comment, rate, isSending, successMessage } = this.state;

        return (
            <>
                {/* ===== I TRE STATI DELL'INTERFACCIA (capitolo 29.5) ===== */}

                {/* 1. Caricamento: lo spinner compare solo se isLoading è true (&&). */}
                {isLoading && <Loading />}

                {/* 2. Errore: null è falsy, quindi l'avviso compare solo se c'è un messaggio.
                    Il messaggio passa al figlio ErrorAlert come prop.
                    Tra i tag mettiamo il pulsante "Riprova" (arriva a ErrorAlert come children):
                    ricarica le recensioni dal server. getComments azzera l'errore all'inizio,
                    quindi se questa volta va bene l'avviso sparisce da solo.
                    onClick={this.getComments} senza parentesi: passiamo la funzione, non la chiamiamo. */}
                {fetchError && (
                    <ErrorAlert message={fetchError}>
                        <Button variant='outline-danger' size='sm' onClick={this.getComments}>
                            Riprova
                        </Button>
                    </ErrorAlert>
                )}

                {/* 3a. Dati arrivati ma lista vuota: un testo è meglio di uno spazio bianco.
                    Non lo mostriamo durante il caricamento né in caso di errore. */}
                {!isLoading && !fetchError && comments.length === 0 && (
                    <p className='small text-secondary'>Nessuna recensione per questo libro. Scrivi la prima!</p>
                )}

                {/* 3b. La lista delle recensioni.
                    key={c._id}: ogni recensione ha un _id unico, perfetto come chiave della lista. */}
                {comments.length > 0 && (
                    <ListGroup className='mb-3'>
                        {comments.map((c) => (
                            <ListGroup.Item
                                key={c._id}
                                className='d-flex justify-content-between align-items-start gap-2'
                            >
                                {/* text-break (Bootstrap): le parole troppo lunghe, come gli indirizzi email,
                                    vanno a capo invece di uscire dalla colonna. */}
                                <div>
                                    <p className='mb-1 text-break'>{c.comment}</p>
                                    {/* author è l'email di chi ha scritto la recensione (lo aggiunge il server dal token) */}
                                    <p className='small text-secondary mb-0 text-break'>
                                        Voto: {c.rate}/5 · {c.author}
                                    </p>
                                </div>
                                {/* Pulsante elimina (extra).
                                    La freccia serve a passare l'_id: senza, la funzione partirebbe subito durante il render.
                                    aria-label: un'emoji da sola non dice niente a uno screen reader. */}
                                <Button
                                    variant='light'
                                    size='sm'
                                    aria-label={`Elimina la recensione di ${c.author}`}
                                    onClick={() => this.deleteComment(c._id)}
                                >
                                    ❌
                                </Button>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                )}

                {/* Conferma dopo il salvataggio: compare solo se successMessage non è null.
                    dismissible aggiunge la X; onClose la chiude rimettendo successMessage a null. */}
                {successMessage && (
                    <Alert variant='success' dismissible onClose={() => this.setState({ successMessage: null })}>
                        {successMessage}
                    </Alert>
                )}

                {/* ===== FORM PER UNA NUOVA RECENSIONE =====
                    onSubmit sul Form: si invia sia cliccando "Invia" sia premendo Invio. */}
                <Form onSubmit={this.addComment}>
                    {/* controlId collega la label al campo: cliccando la scritta si attiva il campo. */}
                    <Form.Group className='mb-2' controlId='comment'>
                        <Form.Label className='small'>La tua recensione</Form.Label>
                        {/* Input controllato: value dallo stato, onChange salva ogni lettera nello stato.
                            as='textarea' trasforma il campo in un'area di testo su più righe.
                            required: il browser blocca l'invio se il campo è vuoto. */}
                        <Form.Control
                            as='textarea'
                            rows={2}
                            required
                            placeholder='Cosa ne pensi?'
                            value={comment}
                            onChange={(e) => this.setState({ comment: e.target.value })}
                        />
                    </Form.Group>

                    <Form.Group className='mb-3' controlId='rate'>
                        <Form.Label className='small'>Valutazione</Form.Label>
                        {/* Select controllata: salviamo il value dell'opzione scelta (una stringa). */}
                        <Form.Select value={rate} onChange={(e) => this.setState({ rate: e.target.value })}>
                            <option value='1'>1 – Pessimo</option>
                            <option value='2'>2 – Scarso</option>
                            <option value='3'>3 – Nella media</option>
                            <option value='4'>4 – Buono</option>
                            <option value='5'>5 – Ottimo</option>
                        </Form.Select>
                    </Form.Group>

                    {/* Mentre la POST è in corso il pulsante è disabilitato e mostra uno spinner piccolo,
                        così non si può inviare due volte (come il form della lezione).
                        È disabilitato anche se il campo è vuoto: trim() toglie gli spazi all'inizio e alla fine,
                        così una recensione fatta solo di spazi non conta come scritta. */}
                    <Button type='submit' variant='dark' disabled={isSending || comment.trim() === ''}>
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
            </>
        );
    }
}

export default CommentArea;
