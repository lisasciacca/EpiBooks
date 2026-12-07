// Importiamo l'array di libri dal file JSON.
// Con Vite i file .json si importano direttamente: "fantasy" diventa un normale array di oggetti
// (ogni libro ha asin, title, img, price, category).
import fantasy from '../data/fantasy.json'

// Component è la classe base da cui ereditano i componenti a classe di React.
// createRef crea un "ref", un puntatore a un elemento vero della pagina (vedi barRef più sotto).
import { Component, createRef } from 'react';

// I componenti di React Bootstrap che usiamo in questo file.
// Form contiene Form.Group, Form.Label, Form.Control e Form.Select.
import { Alert, Button, ButtonGroup, Col, Form, Modal, Row } from 'react-bootstrap';

// La singola card di un libro (componente figlio).
import BookCard from './BookCard';

// L'area delle recensioni: nella colonna a destra su desktop, dentro la modale su mobile.
import CommentArea from './CommentArea';

// Larghezza (in pixel) sotto la quale consideriamo lo schermo "mobile".
// 768 è il breakpoint md di Bootstrap: lo stesso a cui la griglia mette le colonne una sotto l'altra.
const MOBILE_BREAKPOINT = 768;

// Restituisce true se la finestra è più stretta del breakpoint, cioè se siamo su mobile.
// La usano sia lo stato iniziale sia updateLayout: se un giorno la regola cambia, si corregge solo qui.
const isMobileScreen = () => window.innerWidth < MOBILE_BREAKPOINT;

class Catalog extends Component {
    // STATO del componente: i dati che cambiano mentre l'utente usa la pagina.
    // Ogni volta che lo cambiamo con this.setState(), React riesegue render()
    // e la pagina si aggiorna da sola.
    state = {
        order: 'title', // ordinamento scelto: 'title' (A-Z), 'asc' (prezzo crescente), 'desc' (prezzo decrescente)
        search: '',     // il testo scritto nel campo di ricerca ('' = nessuna ricerca)
        maxPrice: '',   // il prezzo massimo scelto nella select ('' = "Tutti", nessun limite)
        // asin del libro selezionato (null = nessun libro selezionato).
        // Sta QUI, nel padre, perché serve a due figli: alle card (per evidenziare quella giusta)
        // e alla sezione delle recensioni (per sapere quali caricare). È l'"elevazione dello stato".
        selected: null,
        showReviews: false, // true quando la modale delle recensioni è aperta (si usa solo su mobile)
        // true se la finestra è più stretta del breakpoint md: decide DOVE compaiono le recensioni
        // (colonna a destra su desktop, modale su mobile). Lo calcoliamo subito, così il primo render è già giusto.
        isMobile: isMobileScreen(),
        barHeight: 0, // altezza in pixel della barra dei filtri, misurata con il ref (vedi updateLayout)
    };

    // REF alla barra dei filtri.
    // In React di solito non si tocca il DOM: si descrive la pagina con stato e props.
    // A volte però serve l'elemento vero, per esempio per MISURARLO: è quello che fa un ref.
    // createRef() crea un contenitore vuoto; nel render lo "agganciamo" alla barra con ref={this.barRef};
    // dopo il render, in this.barRef.current c'è il <div> vero, come se lo avessimo preso con querySelector.
    barRef = createRef();

    // Legge la larghezza della finestra e l'altezza della barra e le salva nello stato.
    // La chiamano componentDidMount (all'inizio) e il listener "resize" (quando la finestra cambia dimensione).
    // Arrow function: "this" resta il componente anche quando è il browser a chiamarla come listener.
    updateLayout = () => {
        const isMobile = isMobileScreen();
        // offsetHeight: altezza dell'elemento in pixel, bordi e padding compresi.
        // ?. per sicurezza: se la barra non esistesse ancora, current sarebbe null.
        const barHeight = this.barRef.current?.offsetHeight ?? 0;
        // Forma con la funzione perché showReviews dipende dal valore precedente:
        // se si passa a desktop la modale va chiusa (le recensioni stanno nella colonna),
        // altrimenti tornando su mobile si riaprirebbe da sola.
        this.setState((prevState) => ({
            isMobile,
            barHeight,
            showReviews: isMobile && prevState.showReviews,
        }));
    };

    // CICLO DI VITA 1: subito dopo il primo render.
    // Ora la barra esiste davvero nella pagina, quindi il ref può misurarla.
    // Aggiungiamo anche un listener "resize" su window: il browser chiama updateLayout
    // ogni volta che la finestra cambia dimensione (o si gira il telefono).
    componentDidMount() {
        this.updateLayout();
        window.addEventListener('resize', this.updateLayout);
    }

    // CICLO DI VITA 2: prima che il componente venga tolto.
    // Un listener aggiunto a window resta attivo anche se il componente sparisce (capitolo 29.6):
    // lo togliamo, passando la STESSA funzione usata per aggiungerlo.
    componentWillUnmount() {
        window.removeEventListener('resize', this.updateLayout);
    }

    // Seleziona un libro. È la funzione che passiamo a ogni BookCard come prop onSelect:
    // la card la chiama con il suo asin e qui, nel padre, facciamo setState.
    // Su mobile apre anche la modale; su desktop no, perché le recensioni sono già nella colonna a destra.
    selectBook = (asin) => {
        this.setState((prevState) => ({ selected: asin, showReviews: prevState.isMobile }));
    };

    render() {
        // Destructuring: tiriamo fuori i tre valori dallo stato,
        // così sotto scriviamo "order" invece di "this.state.order".
        const { order, search, maxPrice, selected, showReviews, isMobile, barHeight } = this.state;

        // Il libro selezionato, per scriverne il titolo sopra le recensioni.
        // find restituisce il primo libro con quell'asin (undefined se selected è null).
        const selectedBook = fantasy.find((book) => book.asin === selected);

        // Calcoliamo la lista dei libri da mostrare partendo dall'array completo.
        // filter e toSorted NON modificano "fantasy": ognuno restituisce un array nuovo,
        // e li concateniamo uno dopo l'altro.
        const books = fantasy
            // 1) FILTRO PER TITOLO
            // Teniamo solo i libri il cui titolo contiene il testo cercato.
            // toLowerCase() su entrambi i lati rende la ricerca indifferente a maiuscole/minuscole:
            // "witcher" trova anche "The Witcher".
            // Se search è '' (stringa vuota), includes('') è sempre true: passano tutti i libri.
            .filter((book) => book.title.toLowerCase().includes(search.toLowerCase()))

            // 2) FILTRO PER PREZZO MASSIMO
            // Se maxPrice è '' ("Tutti") la prima condizione è vera e il libro passa sempre.
            // Altrimenti il libro passa solo se costa meno o quanto il prezzo scelto.
            // Number() serve perché il valore di una select è SEMPRE una stringa ('10', '15'...).
            .filter((book) => maxPrice === '' || book.price <= Number(maxPrice))

            // 3) ORDINAMENTO
            // toSorted confronta i libri a due a due (a e b):
            // un risultato negativo mette a prima di b, positivo mette b prima di a.
            .toSorted((a, b) => {
                // localeCompare confronta due stringhe in ordine alfabetico
                // (la sottrazione funziona solo con i numeri).
                if (order === 'title') return a.title.localeCompare(b.title);
                // a - b: dal prezzo più basso al più alto
                if (order === 'asc') return a.price - b.price;
                // b - a: dal prezzo più alto al più basso
                return b.price - a.price;
            });

        return (
            <section className='mt-4'>
                {/* ===== BARRA DEI FILTRI FISSA =====
                    Contiene ricerca, prezzo, ordinamento e contatore.
                    - sticky-top (classe di Bootstrap = position: sticky; top: 0): mentre scorri la pagina
                      la barra si ferma in cima allo schermo invece di sparire (capitolo 14);
                    - bg-white: senza sfondo, le card passerebbero "sotto" la barra e si vedrebbero attraverso;
                    - pt-3: un po' di spazio sopra, così quando è incollata in cima non tocca il bordo dello schermo;
                    - pb-3: fascia bianca sotto il contatore, che copre anche l'ombra delle card che scorrono sotto;
                    - mb-2: un piccolo margine in più prima della griglia, quando la barra non è ancora incollata in cima;
                    - filters-bar (in App.css): allarga la barra a destra e a sinistra, così copre anche
                      l'ombra e il bordo della card selezionata, che sporgono un po' oltre il contenitore.
                    ref={this.barRef}: aggancia il ref a questo <div>, così updateLayout può misurarne l'altezza. */}
                <div ref={this.barRef} className='filters-bar sticky-top bg-white pt-3 pb-3 mb-2'>
                    {/* ===== RICERCA E FILTRO PREZZO =====
                        Row e Col sono la griglia di Bootstrap.
                        g-3 = spazio tra le colonne, mb-3 = margine sotto la riga. */}
                    <Row className='g-3 mb-3'>
                        <Col md={8}>
                            {/* Form.Group raggruppa label e campo.
                                controlId assegna lo stesso id al campo e il "for" alla label:
                                così cliccando sulla scritta si attiva il campo (utile anche per l'accessibilità). */}
                            <Form.Group controlId='search'>
                                <Form.Label className='small'>Cerca un libro</Form.Label>
                                {/* Form.Control è l'<input> di Bootstrap.
                                    È un COMPONENTE CONTROLLATO:
                                    - value={search}: il campo mostra sempre quello che c'è nello stato;
                                    - onChange: a ogni lettera scritta riceviamo l'evento "e",
                                      e.target è l'input, e.target.value il suo testo attuale,
                                      e lo salviamo nello stato con setState.
                                    setState fa ripartire render(), che ricalcola "books" con il nuovo testo:
                                    ecco perché la lista si filtra mentre scrivi. */}
                                <Form.Control
                                    type='search'
                                    placeholder='Titolo...'
                                    value={search}
                                    onChange={(e) => this.setState({ search: e.target.value })}
                                />
                            </Form.Group>
                        </Col>

                        <Col md={4}>
                            <Form.Group controlId='maxPrice'>
                                <Form.Label className='small'>Prezzo massimo</Form.Label>
                                {/* Form.Select è la <select> di Bootstrap, anche lei controllata:
                                    value={maxPrice} decide quale opzione è selezionata,
                                    onChange salva nello stato il "value" dell'opzione scelta.
                                    Attenzione: salviamo il value ('10'), non il testo visibile ('Fino a 10 €'). */}
                                <Form.Select
                                    value={maxPrice}
                                    onChange={(e) => this.setState({ maxPrice: e.target.value })}
                                >
                                    <option value=''>Tutti</option>
                                    <option value='10'>Fino a 10 €</option>
                                    <option value='15'>Fino a 15 €</option>
                                    <option value='20'>Fino a 20 €</option>
                                </Form.Select>
                            </Form.Group>
                        </Col>
                    </Row>

                    {/* ===== BOTTONI DI ORDINAMENTO =====
                        ButtonGroup unisce i bottoni in un'unica barra; size='sm' li rimpicciolisce.
                        Ogni bottone:
                        - variant: è 'dark' (pieno) se è l'ordinamento attivo, altrimenti 'outline-dark' (solo bordo);
                        - onClick: cambia "order" nello stato, quindi render() riordina la lista. */}
                    <ButtonGroup size='sm' className='mb-3'>
                        <Button
                            variant={order === 'title' ? 'dark' : 'outline-dark'}
                            onClick={() => this.setState({ order: 'title' })}
                        >
                            Titolo
                        </Button>
                        <Button
                            variant={order === 'asc' ? 'dark' : 'outline-dark'}
                            onClick={() => this.setState({ order: 'asc' })}
                        >
                            Prezzo ↑
                        </Button>
                        <Button
                            variant={order === 'desc' ? 'dark' : 'outline-dark'}
                            onClick={() => this.setState({ order: 'desc' })}
                        >
                            Prezzo ↓
                        </Button>
                    </ButtonGroup>

                    {/* ===== CONTATORE =====
                        books è l'array GIÀ filtrato: la sua lunghezza è il numero di libri trovati,
                        e si aggiorna da solo a ogni ricerca o cambio di prezzo.
                        Sulla stessa riga, a destra, l'indicazione per aprire le recensioni.
                        - d-flex + justify-content-between: contatore a sinistra, messaggio a destra;
                        - flex-wrap: su schermi stretti il messaggio va a capo sotto il contatore;
                        - column-gap-3: spazio tra i due testi quando stanno sulla stessa riga;
                        - mb-0: nessun margine sotto la riga (anche i due <p> hanno mb-0): lo spazio sotto lo dà
                          il pb-3 della barra, così resta DENTRO lo sfondo bianco invece di uscirne. */}
                    <div className='d-flex justify-content-between flex-wrap column-gap-3 small text-secondary mb-0'>
                        <p className='mb-0'>{books.length} libri trovati</p>
                        <p className='mb-0'>Clicca su un libro per leggere o scrivere una recensione</p>
                    </div>
                </div>
                {/* fine della barra dei filtri fissa */}

                {/* ===== DUE COLONNE: CATALOGO E RECENSIONI =====
                    Su desktop la griglia dei libri occupa 8 colonne su 12 (md={8}) e le recensioni le altre 4 (md={4}).
                    Su mobile la colonna delle recensioni non c'è (le recensioni si aprono nella modale)
                    e la griglia prende tutta la larghezza.
                    g-4: spazio tra le due colonne. */}
                <Row className='g-4'>
                    <Col md={8}>
                        {/* ===== GRIGLIA DELLE CARD =====
                            map trasforma ogni libro dell'array in una colonna con dentro una BookCard.
                            Colonne per riga: 1 su mobile (sm=12), 2 su tablet (md=6), 3 su desktop (lg=4):
                            la griglia ora ha meno spazio, perché a destra ci sono le recensioni.
                            key={book.asin}: React vuole una chiave UNICA per ogni elemento di una lista,
                            per capire quale elemento è cambiato; l'asin è unico per ogni libro.
                            Se nessun libro supera i filtri (books.length === 0), al posto della griglia
                            mostriamo un avviso con il pulsante per azzerare i filtri (ternario, capitolo 27). */}
                        {books.length === 0 ? (
                            <Alert variant='info' className='d-flex justify-content-between align-items-center flex-wrap gap-2'>
                                <span>Nessun libro trovato con questi filtri.</span>
                                {/* Rimette ricerca e prezzo ai valori iniziali: render() ricalcola books e i libri ricompaiono.
                                    L'ordinamento non lo tocchiamo: non nasconde nessun libro. */}
                                <Button variant='outline-dark' size='sm' onClick={() => this.setState({ search: '', maxPrice: '' })}>
                                    Azzera filtri
                                </Button>
                            </Alert>
                        ) : (
                            <Row className='g-3'>
                                {books.map((book) => (
                                    <Col sm={12} md={6} lg={4} key={book.asin}>
                                        {/* Le tre props della card:
                                            - book: i dati del libro;
                                            - isSelected: true solo per la card del libro selezionato (calcolato qui, nel padre);
                                            - onSelect={this.selectBook}: passiamo la FUNZIONE, senza parentesi (non la chiamiamo):
                                              sarà la card a chiamarla al clic, con il suo asin. */}
                                        <BookCard
                                            book={book}
                                            isSelected={selected === book.asin}
                                            onSelect={this.selectBook}
                                        />
                                    </Col>
                                ))}
                            </Row>
                        )}
                    </Col>

                    {/* ===== COLONNA DELLE RECENSIONI (solo desktop) =====
                        && : la colonna esiste solo se NON siamo su mobile.
                        È un solo CommentArea alla volta (qui oppure nella modale), così le recensioni
                        non vengono mai scaricate due volte. */}
                    {!isMobile && (
                        <Col md={4}>
                            {/* <aside>: contenuto collegato a quello principale, accanto al catalogo.
                                reviews-sidebar (in App.css): la colonna resta ferma mentre scorri la pagina (position: sticky).
                                Lo style usa l'altezza della barra misurata con il ref:
                                - top: la colonna si ferma esattamente SOTTO la barra dei filtri, che è fissa in cima;
                                - maxHeight: la colonna non supera lo spazio che resta sullo schermo
                                  (100vh = tutta l'altezza della finestra, meno la barra, meno 1rem di margine);
                                  se le recensioni sono tante, scorrono DENTRO la colonna.
                                aria-label: dà un nome all'<aside> per gli screen reader. */}
                            <aside
                                className='reviews-sidebar'
                                style={{ top: barHeight, maxHeight: `calc(100vh - ${barHeight}px - 1rem)` }}
                                aria-label='Recensioni'
                            >
                                {/* Finché non c'è un libro selezionato mostriamo l'indicazione;
                                    poi il titolo del libro e le sue recensioni (ternario). */}
                                {selected ? (
                                    <>
                                        <h2 className='fs-6 mb-3'>Recensioni: {selectedBook?.title}</h2>
                                        {/* CommentArea resta sempre la stessa mentre cambi libro:
                                            le cambia solo la prop asin, e la GET la rifà componentDidUpdate (in CommentArea). */}
                                        <CommentArea asin={selected} />
                                    </>
                                ) : (
                                    <p className='small text-secondary'>Seleziona un libro per leggerne le recensioni.</p>
                                )}
                            </aside>
                        </Col>
                    )}
                </Row>

                {/* ===== MODALE DELLE RECENSIONI (solo mobile) =====
                    && : la modale esiste solo su mobile, dove non c'è spazio per la colonna a destra.
                    Una sola modale per tutto il catalogo: mostra le recensioni del libro selezionato.
                    - show: la modale è visibile quando showReviews è true;
                    - onHide: chiamata dalla X, da Esc e dal clic sullo sfondo; rimette showReviews a false;
                    - centered: centra la finestra in verticale;
                    - size='lg': modale più larga, dal breakpoint lg in su (sotto si adatta allo schermo);
                    - scrollable: scorre solo il corpo della modale, mentre l'intestazione con la X
                      resta sempre in alto a destra, anche con tante recensioni.
                    Quando la modale si chiude React Bootstrap toglie il suo contenuto:
                    CommentArea viene smontata (componentWillUnmount annulla la richiesta)
                    e alla prossima apertura viene ricreata (componentDidMount ricarica le recensioni). */}
                {isMobile && (
                    <Modal show={showReviews} onHide={() => this.setState({ showReviews: false })} centered size='lg' scrollable>
                        {/* align-items-start: la X si allinea in alto, alla prima riga del titolo.
                            Senza, l'intestazione di Bootstrap centra in verticale titolo e X,
                            e con un titolo su due righe la X finirebbe a metà altezza. */}
                        <Modal.Header closeButton className='align-items-start'>
                            {/* ?. evita l'errore se nessun libro è selezionato */}
                            <Modal.Title as='h2' className='fs-5'>
                                Recensioni: {selectedBook?.title}
                            </Modal.Title>
                        </Modal.Header>
                        <Modal.Body>
                            {/* La prop asin dice a CommentArea di quale libro caricare le recensioni */}
                            {selected && <CommentArea asin={selected} />}
                        </Modal.Body>
                    </Modal>
                )}
            </section>
        );
    }
}

export default Catalog;
