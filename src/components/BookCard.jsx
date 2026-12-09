import { Card } from 'react-bootstrap';

// Creato fuori dal componente, così non viene ricreato a ogni render.
const euro = new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
});

// Card di un libro. Il libro selezionato vive nello stato del padre (Catalog):
// la card lo riceve con isSelected e, al clic, chiama onSelect per avvisare il padre.
// I dati scendono con le props, gli eventi risalgono con le funzioni.
// coverOnly (facoltativa, di default false): mostra solo la copertina, senza titolo e prezzo.
function BookCard({ book, isSelected, onSelect, coverOnly = false }) {
    return (
        // book-card-selected (App.css): linea rossa sotto la card del libro selezionato.
        // tabIndex, role, aria-label e onKeyDown rendono la card usabile da tastiera (Invio o Spazio)
        // e con lo screen reader; preventDefault evita che lo Spazio faccia scorrere la pagina.
        <Card
            className={isSelected ? 'book-card book-card-selected h-100' : 'book-card h-100'}
            style={{ cursor: 'pointer' }}
            tabIndex={0}
            role='button'
            aria-label={`Recensioni di ${book.title}`}
            // Solo copertina: il titolo completo compare passando il mouse
            title={coverOnly ? book.title : undefined}
            onClick={() => onSelect(book.asin)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(book.asin);
                }
            }}
        >
            {/* aspectRatio + object-fit-cover: copertine tutte uguali, senza deformarle */}
            <Card.Img
                variant="top"
                src={book.img}
                alt={book.title}
                className='object-fit-cover'
                style={{ aspectRatio: '2 / 3' }}
            />
            {!coverOnly && (
                <Card.Body className='small pt-2'>
                    {/* book-title taglia a 2 righe; il titolo completo è nel tooltip (title) */}
                    <Card.Title as='p' className='book-title fs-6 fw-normal mb-2' title={book.title}>
                        {book.title}
                    </Card.Title>
                    <Card.Text>{euro.format(book.price)}</Card.Text>
                </Card.Body>
            )}
        </Card>
    );
}

export default BookCard;
