// Funzione serverless: fa da intermediario tra il sito e l'API delle recensioni di Strive School.
// Gira sul server di Netlify, non nel browser: il token resta qui e non finisce mai nel JavaScript del sito.
// Accetta solo le operazioni che usa EpiBooks e controlla i dati prima di inoltrarli.
import catalog from '../../src/data/fantasy.json' with { type: 'json' };

const API = 'https://striveschool-api.herokuapp.com/api/comments/';

// Asin dei 150 libri: si accettano recensioni solo per i libri del catalogo.
const ASINS = new Set(catalog.map((book) => book.asin));
const isAsin = (value) => typeof value === 'string' && ASINS.has(value);
// _id delle recensioni: 24 caratteri esadecimali (formato di MongoDB).
const isCommentId = (value) => /^[a-f0-9]{24}$/.test(value ?? '');

const error = (message, status) => Response.json({ error: message }, { status });

export default async (req, context) => {
    // Variabile d'ambiente impostata su Netlify (o nel file .env in locale), senza il prefisso VITE_.
    const token = Netlify.env.get('STRIVE_TOKEN');
    if (!token) return error('Token mancante sul server', 503);

    const { id } = context.params;
    const init = {
        method: req.method,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    };
    let target;

    if (req.method === 'GET') {
        // /api/comments → tutte le recensioni; /api/comments/:id → quelle di un libro (id = asin).
        if (id && !isAsin(id)) return error('Libro non presente nel catalogo', 400);
        target = API + (id ?? '');
    } else if (req.method === 'POST') {
        if (id) return error('Indirizzo non valido', 404);
        let body;
        try {
            body = await req.json();
        } catch {
            return error('Dati non validi', 400);
        }
        const comment = typeof body.comment === 'string' ? body.comment.trim() : '';
        const rate = Number(body.rate);
        if (!comment || comment.length > 500) return error('Recensione vuota o troppo lunga', 400);
        if (!Number.isInteger(rate) || rate < 1 || rate > 5) return error('Voto non valido', 400);
        if (!isAsin(body.elementId)) return error('Libro non presente nel catalogo', 400);
        // Si inoltrano solo i tre campi previsti, già ripuliti.
        init.body = JSON.stringify({ comment, rate, elementId: body.elementId });
        target = API;
    } else if (req.method === 'DELETE') {
        if (!isCommentId(id)) return error('Recensione non valida', 400);
        target = API + id;
    } else {
        return error('Metodo non permesso', 405);
    }

    try {
        const response = await fetch(target, init);
        // Risposta inoltrata così com'è: stesso stato e stesso contenuto.
        return new Response(await response.text(), {
            status: response.status,
            headers: { 'Content-Type': response.headers.get('Content-Type') ?? 'application/json' },
        });
    } catch {
        return error('API delle recensioni non raggiungibile', 502);
    }
};

// Indirizzi e metodi a cui risponde la funzione.
export const config = {
    path: ['/api/comments', '/api/comments/:id'],
    method: ['GET', 'POST', 'DELETE'],
};
