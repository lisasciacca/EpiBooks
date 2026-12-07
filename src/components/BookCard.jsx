// I componenti di React Bootstrap che usiamo per la card.
import { Card } from 'react-bootstrap';

// Formattatore per i prezzi in euro, nel formato italiano (es. 9,59 €).
// Lo creiamo una volta sola fuori dal componente, così non viene ricreato a ogni render.
// Sta qui perché il prezzo ora lo mostra solo la card.
const euro = new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
});

// BookCard mostra UN libro del catalogo.
// È un componente "figlio" di Catalog e riceve tre props:
// - book: l'oggetto del libro (asin, title, img, price...);
// - isSelected: true se questo è il libro selezionato, per evidenziarlo;
// - onSelect: una FUNZIONE del padre (Catalog), da chiamare quando l'utente sceglie questo libro.
//
// ELEVAZIONE DELLO STATO (lifting state up):
// il libro selezionato NON sta nello stato della card, ma nello stato del padre (Catalog),
// perché serve anche alla sezione delle recensioni, che è un altro figlio di Catalog.
// La card non può cambiare lo stato del padre (le props sono in sola lettura):
// può però CHIAMARE la funzione onSelect che il padre le ha passato, dandole il proprio asin.
// È il padre a fare setState: i dati scendono con le props, gli eventi risalgono con le funzioni.
function BookCard({ book, isSelected, onSelect }) {
    return (
        // h-100: tutte le card di una riga hanno la stessa altezza.
        // Clic sulla card = chiamiamo onSelect(book.asin): il padre salva l'asin come libro selezionato
        // (e su mobile apre anche la modale delle recensioni).
        // La card selezionata riceve in più border-primary (bordo blu), border-2 (più spesso) e shadow (ombra):
        // isSelected arriva dal padre, che lo ricalcola a ogni render, quindi l'evidenziazione
        // passa da sola alla nuova card quando ne clicchi un'altra.
        // cursor: 'pointer' trasforma il puntatore nella manina, per far capire che la card è cliccabile
        // (Bootstrap non ha una classe per il cursore, per questo serve lo style).
        // book-card (in App.css): la card si alza leggermente al passaggio del mouse o quando ha il focus.
        // ACCESSIBILITÀ (capitolo 13): una card non è un pulsante, quindi da sola non si raggiunge con la tastiera.
        // - tabIndex={0}: la card entra nella sequenza del tasto Tab;
        // - role='button': lo screen reader la annuncia come un pulsante;
        // - aria-label: cosa fa il pulsante, letto dallo screen reader;
        // - onKeyDown: con Invio o Spazio si seleziona il libro, come con il clic.
        //   preventDefault evita che lo Spazio faccia anche scorrere la pagina.
        <Card
            className={isSelected ? 'book-card h-100 border-primary border-2 shadow' : 'book-card h-100'}
            style={{ cursor: 'pointer' }}
            tabIndex={0}
            role='button'
            aria-label={`Recensioni di ${book.title}`}
            onClick={() => onSelect(book.asin)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(book.asin);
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
                    Il titolo completo si legge anche sopra le recensioni. */}
                <Card.Title as='p' className='book-title fs-6 fw-normal mb-2' title={book.title}>
                    {book.title}
                </Card.Title>
                {/* Il prezzo formattato in euro con il formattatore definito in alto */}
                <Card.Text>{euro.format(book.price)}</Card.Text>
            </Card.Body>
        </Card>
    );
}

export default BookCard;
