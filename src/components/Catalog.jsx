// Importiamo l'array di libri dal file JSON.
// Con Vite i file .json si importano direttamente: "fantasy" diventa un normale array di oggetti
// (ogni libro ha asin, title, img, price, category).
import fantasy from '../data/fantasy.json'

// Component è la classe base da cui ereditano i componenti a classe di React.
import { Component } from 'react';

// I componenti di React Bootstrap che usiamo in questo file.
// Form contiene Form.Group, Form.Label, Form.Control e Form.Select.
import { Alert, Button, ButtonGroup, Card, Col, Form, Modal, Row } from 'react-bootstrap';

// L'area delle recensioni, mostrata dentro la modale.
import CommentArea from './CommentArea';

// Formattatore per i prezzi in euro, nel formato italiano (es. 9,59 €).
// Lo creiamo una volta sola fuori dal componente, così non viene ricreato a ogni render.
const euro = new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
});

class Catalog extends Component {
    // STATO del componente: i dati che cambiano mentre l'utente usa la pagina.
    // Ogni volta che lo cambiamo con this.setState(), React riesegue render()
    // e la pagina si aggiorna da sola.
    state = {
        order: 'title', // ordinamento scelto: 'title' (A-Z), 'asc' (prezzo crescente), 'desc' (prezzo decrescente)
        search: '',     // il testo scritto nel campo di ricerca ('' = nessuna ricerca)
        maxPrice: '',   // il prezzo massimo scelto nella select ('' = "Tutti", nessun limite)
        selected: null,     // asin del libro cliccato (null = nessun libro selezionato)
        showReviews: false, // true quando la modale delle recensioni è aperta
    };

    // Apre la modale delle recensioni di un libro: in un solo setState il suo asin diventa
    // il libro selezionato e la modale si apre (showReviews: true).
    // È un metodo a parte perché lo usano sia il clic sia la tastiera (Invio / Spazio).
    // Arrow function: così "this" resta il componente anche quando React la chiama da un evento.
    openReviews = (asin) => {
        this.setState({ selected: asin, showReviews: true });
    };

    render() {
        // Destructuring: tiriamo fuori i tre valori dallo stato,
        // così sotto scriviamo "order" invece di "this.state.order".
        const { order, search, maxPrice, selected, showReviews } = this.state;

        // Il libro selezionato, per scriverne il titolo nella modale.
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
                      l'ombra e il bordo della card selezionata, che sporgono un po' oltre il contenitore. */}
                <div className='filters-bar sticky-top bg-white pt-3 pb-3 mb-2'>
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

                {/* ===== GRIGLIA DELLE CARD =====
                    map trasforma ogni libro dell'array in una colonna con dentro una Card.
                    Colonne per riga: 1 su mobile (sm=12), 2 su tablet (md=6), 3 su desktop (lg=4), 4 su schermi larghi (xl=3).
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
                            <Col sm={12} md={6} lg={4} xl={3} key={book.asin}>
                                {/* h-100: tutte le card di una riga hanno la stessa altezza.
                                    Clic sulla card = in un solo setState il suo asin va nello stato come libro selezionato
                                    e si apre la modale delle recensioni (showReviews: true).
                                    Chiudendo la modale, selected non cambia: il libro resta evidenziato.
                                    La card selezionata riceve in più border-primary (bordo blu), border-2 (più spesso) e shadow (ombra):
                                    il confronto selected === book.asin si rifà a ogni render, quindi l'evidenziazione
                                    passa da sola alla nuova card quando ne clicchi un'altra.
                                    cursor: 'pointer' trasforma il puntatore nella manina, per far capire che la card è cliccabile
                                    (Bootstrap non ha una classe per il cursore, per questo serve lo style).
                                    book-card (in App.css): la card si alza leggermente al passaggio del mouse o quando ha il focus.
                                    ACCESSIBILITÀ (capitolo 13): una card non è un pulsante, quindi da sola non si raggiunge con la tastiera.
                                    - tabIndex={0}: la card entra nella sequenza del tasto Tab;
                                    - role='button': lo screen reader la annuncia come un pulsante;
                                    - aria-label: cosa fa il pulsante, letto dallo screen reader;
                                    - onKeyDown: con Invio o Spazio si apre la modale, come con il clic.
                                      preventDefault evita che lo Spazio faccia anche scorrere la pagina. */}
                                <Card
                                    className={selected === book.asin ? 'book-card h-100 border-primary border-2 shadow' : 'book-card h-100'}
                                    style={{ cursor: 'pointer' }}
                                    tabIndex={0}
                                    role='button'
                                    aria-label={`Recensioni di ${book.title}`}
                                    onClick={() => this.openReviews(book.asin)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            this.openReviews(book.asin);
                                        }
                                    }}
                                >
                                    {/* Copertina:
                                        - aspectRatio '2 / 3' dà a tutte le immagini le stesse proporzioni, quindi la stessa altezza;
                                        - object-fit-cover riempie il riquadro senza deformare l'immagine (ritaglia i bordi se serve);
                                        - alt è il testo letto dagli screen reader e mostrato se l'immagine non si carica. */}
                                    <Card.Img
                                        variant="top"
                                        src={book.img}
                                        alt={book.title}
                                        className='object-fit-cover'
                                        style={{ aspectRatio: '2 / 3' }}
                                    />
                                    <Card.Body className='small pt-2'>
                                        {/* as='p': il titolo diventa un paragrafo invece di un <h5>,
                                            fs-6 e fw-normal lo rendono di dimensione e peso normali.
                                            book-title (in App.css) taglia i titoli lunghi a 2 righe con i puntini;
                                            l'attributo title mostra il titolo completo passando il mouse (tooltip del browser).
                                            Il titolo completo si legge anche nell'intestazione della modale. */}
                                        <Card.Title as='p' className='book-title fs-6 fw-normal mb-2' title={book.title}>
                                            {book.title}
                                        </Card.Title>
                                        {/* Il prezzo formattato in euro con il formattatore definito in alto */}
                                        <Card.Text>{euro.format(book.price)}</Card.Text>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}

                {/* ===== MODALE DELLE RECENSIONI =====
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
            </section>
        );
    }
}

export default Catalog;
