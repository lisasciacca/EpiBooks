// "La tua lista": libri letti e da leggere, salvati nel localStorage come liste di asin.
const LIST_KEY = 'epibooks-list';

export const EMPTY_LIST = { read: [], toRead: [] };

// try/catch: il localStorage può essere bloccato o contenere un dato rovinato.
export const loadList = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(LIST_KEY));
        if (Array.isArray(saved?.read) && Array.isArray(saved?.toRead)) return saved;
        return EMPTY_LIST;
    } catch {
        return EMPTY_LIST;
    }
};

export const saveList = (list) => {
    try {
        localStorage.setItem(LIST_KEY, JSON.stringify(list));
    } catch {
        // Se non si può salvare, la lista funziona lo stesso fino al ricaricamento.
    }
};
