// Funzione serverless: chiede a Google Books i dati di un libro del catalogo.
// La chiave API resta sul server di Netlify e non finisce nel JavaScript del sito.
import catalog from '../../src/data/fantasy.json' with { type: 'json' };

const ASINS = new Set(catalog.map((book) => book.asin));

export default async (req, context) => {
    // L'asin del catalogo è l'ISBN-10 del libro.
    const { isbn } = context.params;
    if (!ASINS.has(isbn)) return Response.json({ error: 'Libro non presente nel catalogo' }, { status: 400 });

    const url = new URL('https://www.googleapis.com/books/v1/volumes');
    url.searchParams.set('q', `isbn:${isbn}`);
    // Facoltativa: senza chiave Google usa un limite condiviso che spesso è esaurito.
    const key = Netlify.env.get('GOOGLE_BOOKS_KEY');
    if (key) url.searchParams.set('key', key);

    try {
        const response = await fetch(url);
        return new Response(await response.text(), {
            status: response.status,
            headers: {
                'Content-Type': 'application/json',
                // I dati di un libro cambiano di rado: il browser li tiene per un giorno.
                'Cache-Control': response.ok ? 'public, max-age=86400' : 'no-store',
            },
        });
    } catch {
        return Response.json({ error: 'Google Books non raggiungibile' }, { status: 502 });
    }
};

export const config = {
    path: '/api/books/:isbn',
    method: 'GET',
};
