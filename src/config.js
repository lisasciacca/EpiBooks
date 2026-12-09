// Impostazioni dell'API delle recensioni, in un file solo.

// Finisce con "/": per GET e DELETE basta aggiungere l'asin o l'_id.
export const COMMENTS_URL = 'https://striveschool-api.herokuapp.com/api/comments/';

// Letto dal file .env (Vite espone solo le variabili che iniziano con VITE_).
export const TOKEN = import.meta.env.VITE_API_TOKEN;

export const authHeaders = {
    Authorization: `Bearer ${TOKEN}`,
    'Content-Type': 'application/json',
};
