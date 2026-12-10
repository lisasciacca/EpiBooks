// Indirizzi delle API, in un file solo.
// Il sito non chiama più direttamente Strive School e Google Books: chiama le funzioni serverless
// in netlify/functions, che aggiungono token e chiave sul server. Nel browser non c'è nessun segreto.

// Recensioni: /api/comments (tutte), /api/comments/<asin> (un libro), /api/comments/<_id> (DELETE).
export const COMMENTS_URL = '/api/comments';

// Dati di un libro da Google Books: /api/books/<asin>.
export const BOOKS_URL = '/api/books/';

export const jsonHeaders = {
    'Content-Type': 'application/json',
};
