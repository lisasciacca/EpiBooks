// Recensioni scritte da questo browser: i loro _id, salvati nel localStorage.
// Servono a mostrare il pulsante "Elimina" solo sulle proprie recensioni.
// Attenzione: è un controllo solo nell'interfaccia, il server non lo verifica.
const MY_REVIEWS_KEY = 'epibooks-my-reviews';

// try/catch: il localStorage può essere bloccato o contenere un dato rovinato.
export const loadMyReviews = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(MY_REVIEWS_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
};

export const saveMyReviews = (ids) => {
    try {
        localStorage.setItem(MY_REVIEWS_KEY, JSON.stringify(ids));
    } catch {
        // Se non si può salvare, il pulsante resta visibile fino al ricaricamento.
    }
};
