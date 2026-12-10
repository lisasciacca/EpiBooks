// Impostazioni dell'API delle recensioni, in un file solo.

// Finisce con "/": per GET e DELETE basta aggiungere l'asin o l'_id.
export const COMMENTS_URL = 'https://striveschool-api.herokuapp.com/api/comments/';

// Letto dal file .env (Vite espone solo le variabili che iniziano con VITE_).
export const TOKEN = import.meta.env.VITE_API_TOKEN;

export const authHeaders = {
    Authorization: `Bearer ${TOKEN}`,
    'Content-Type': 'application/json',
};

// Google Books: dati del libro (descrizione, autore, pagine...) cercati per ISBN; l'asin è l'ISBN-10.
export const BOOKS_URL = 'https://www.googleapis.com/books/v1/volumes?q=isbn:';

// Chiave facoltativa: senza, Google usa un limite giornaliero condiviso che spesso è già esaurito.
export const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_BOOKS_KEY;
