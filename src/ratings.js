// Funzioni per le stelle, usate da più componenti.

// Voto sicuro tra 0 e 5: l'API è condivisa e un valore strano farebbe andare in errore repeat().
export const toStars = (rate) => Math.min(5, Math.max(0, Math.round(Number(rate)) || 0));

// Da tutte le recensioni a un oggetto { asin: { average, count } }.
// Prima si sommano i voti di ogni libro, poi si divide per il numero di recensioni.
export const getRatings = (comments) => {
    const totals = {};
    comments.forEach((c) => {
        const vote = Math.min(5, Math.max(0, Number(c.rate) || 0));
        if (!totals[c.elementId]) totals[c.elementId] = { sum: 0, count: 0 };
        totals[c.elementId].sum += vote;
        totals[c.elementId].count += 1;
    });

    const ratings = {};
    Object.keys(totals).forEach((asin) => {
        ratings[asin] = {
            average: totals[asin].sum / totals[asin].count,
            count: totals[asin].count,
        };
    });
    return ratings;
};
