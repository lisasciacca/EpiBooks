// Impostazioni dell'API delle recensioni, raccolte in un file solo.
// I componenti che fanno richieste le importano da qui (export con nome, quindi tra graffe):
// se un giorno l'indirizzo cambia, si corregge in un punto solo.

// Indirizzo dell'API delle recensioni (dal Discord del corso, esercizio W9-D4).
// Finisce già con "/", quindi per GET e DELETE basta aggiungere in fondo l'asin o l'_id.
export const COMMENTS_URL = 'https://striveschool-api.herokuapp.com/api/comments/';

// Il token NON è scritto qui: lo legge Vite dal file .env, nella cartella principale del progetto.
// import.meta.env contiene le variabili del .env; Vite rende disponibili solo quelle che iniziano con VITE_.
export const TOKEN = import.meta.env.VITE_API_TOKEN;

// Gli header da mandare con ogni richiesta all'API:
// - Authorization: "Bearer " seguito dal token, così il server sa chi siamo (capitolo 24);
// - Content-Type: dice al server che il body della POST è in formato JSON.
export const authHeaders = {
    Authorization: `Bearer ${TOKEN}`,
    'Content-Type': 'application/json',
};
