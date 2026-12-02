// Importiamo l'array di libri dal file JSON.
// Con Vite i file .json si importano direttamente: "fantasy" diventa un normale array di oggetti
// (ogni libro ha asin, title, img, price, category).
import fantasy from '../data/fantasy.json'

// Component è la classe base da cui ereditano i componenti a classe di React.
import { Component } from 'react';

// I componenti di React Bootstrap che usiamo in questo file.
// Form contiene Form.Group, Form.Label, Form.Control e Form.Select.
import { Button, ButtonGroup, Card, Col, Form, Row } from 'react-bootstrap';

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
    };

    render() {
        // Destructuring: tiriamo fuori i tre valori dallo stato,
        // così sotto scriviamo "order" invece di "this.state.order".
        const { order, search, maxPrice } = this.state;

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
                    e si aggiorna da solo a ogni ricerca o cambio di prezzo. */}
                <p className='small text-secondary'>{books.length} libri trovati</p>

                {/* ===== GRIGLIA DELLE CARD =====
                    map trasforma ogni libro dell'array in una colonna con dentro una Card.
                    Colonne per riga: 1 su mobile (sm=12), 2 su tablet (md=6), 3 su desktop (lg=4), 4 su schermi larghi (xl=3).
                    key={book.asin}: React vuole una chiave UNICA per ogni elemento di una lista,
                    per capire quale elemento è cambiato; l'asin è unico per ogni libro. */}
                <Row className='g-3'>
                    {books.map((book) => (
                        <Col sm={12} md={6} lg={4} xl={3} key={book.asin}>
                            {/* h-100: tutte le card di una riga hanno la stessa altezza */}
                            <Card className='h-100'>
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
                                        fs-6 e fw-normal lo rendono di dimensione e peso normali */}
                                    <Card.Title as='p' className='fs-6 fw-normal mb-2'>
                                        {book.title}
                                    </Card.Title>
                                    {/* Il prezzo formattato in euro con il formattatore definito in alto */}
                                    <Card.Text>{euro.format(book.price)}</Card.Text>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            </section>
        );
    }
}

export default Catalog;
