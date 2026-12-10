# ![Logo EpiBooks](https://raw.githubusercontent.com/lisasciacca/EpiBooks/main/public/epibooks-logo.svg) EPIBOOKS - Catalogo di libri fantasy

Questa repository contiene il codice sorgente di **EpiBooks**, una web app in React che presenta un catalogo di 150 libri fantasy, realizzata come esercizio per il corso di sviluppo web front-end di Epicode. L'applicazione permette di cercare i libri per titolo, filtrarli e ordinarli in base alla media delle stelle, e aprire per ognuno una pagina di dettaglio con prezzo di copertina, descrizione e recensioni degli altri lettori, in cui leggere, scrivere ed eliminare recensioni tramite un'API con autenticazione a token. Ogni lettore può salvare i libri letti e da leggere nella sua lista, e usare il sito in italiano o in inglese, anche in una modalità accessibilità con testo più grande e contrasto alto.

**🔗 Prova il sito:** [epibooks-fantasy.netlify.app](https://epibooks-fantasy.netlify.app)

![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black) ![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white) ![JavaScript ES6+](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![Bootstrap 5.3](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=flat-square&logo=bootstrap&logoColor=white) ![React Bootstrap 2.10](https://img.shields.io/badge/React_Bootstrap-2.10-41E0FD?style=flat-square&logo=reactbootstrap&logoColor=black) ![React Router 8](https://img.shields.io/badge/React_Router-8-CA4245?style=flat-square&logo=reactrouter&logoColor=white) ![Strive School API](https://img.shields.io/badge/Strive_School-API-2b2f33?style=flat-square) ![Google Books API](https://img.shields.io/badge/Google_Books-API-4285F4?style=flat-square&logo=google&logoColor=white) ![Google Fonts](https://img.shields.io/badge/Google_Fonts-4285F4?style=flat-square&logo=googlefonts&logoColor=white) ![Pexels](https://img.shields.io/badge/Pexels-05A081?style=flat-square&logo=pexels&logoColor=white) ![Vecteezy](https://img.shields.io/badge/Vecteezy-FF7C44?style=flat-square) ![Netlify](https://img.shields.io/badge/Netlify-Functions-00C7B7?style=flat-square&logo=netlify&logoColor=white) ![oxlint](https://img.shields.io/badge/oxlint-1.94-32F3E9?style=flat-square)

---

> 🟡 **Stato del progetto:** funzionalità richieste completate e funzionanti, in fase di rifinitura grafica. Questo file viene aggiornato a mano a mano che il progetto viene realizzato.

## 📑 Indice

- [Funzionalità](#-funzionalità)
- [Tecnologie Utilizzate](#️-tecnologie-utilizzate)
- [Come Eseguire il Progetto Locale](#-come-eseguire-il-progetto-locale)
- [Pubblicazione su Netlify](#-pubblicazione-su-netlify)
- [Struttura del progetto](#-struttura-del-progetto)
- [Architettura, Responsive Design e Media Query](#-architettura-responsive-design-e-media-query)
- [Albero dei componenti](#-albero-dei-componenti)
- [Come funziona](#️-come-funziona)
- [Aspetto grafico](#-aspetto-grafico)
- [Extra e dettagli](#-extra-e-dettagli)
- [Convenzioni di codice](#-convenzioni-di-codice)
- [FAQ](#-faq)
- [Risoluzione dei problemi](#-risoluzione-dei-problemi)
- [Aggiornamenti](#-aggiornamenti)
- [Realizzato da](#-realizzato-da)

### ✨ Funzionalità

L'applicazione è scritta in React con componenti a funzione e hook, e usa i componenti di React Bootstrap con il tema scuro di Bootstrap 5:

- **Catalogo**: I 150 libri del file `fantasy.json` sono mostrati in una griglia di card con copertina, titolo e media delle stelle; da 2 libri per riga su telefono fino a 6 su schermi grandi.
- **Media delle stelle**: Ogni card mostra la media dei voti e il numero di recensioni (es. ★★★★☆ 4,2 (5)), oppure "Nessuna recensione"; lo screen reader legge "Media 4,2 su 5, 5 recensioni".
- **Ricerca per titolo**: Campo di ricerca controllato che filtra i libri mentre si scrive, senza distinguere maiuscole e minuscole.
- **Filtro "Mostra"**: Select con "Tutti", "Non letti" e "Non in lista", per nascondere dal catalogo i libri già letti o tutti quelli della propria lista; si combina con la ricerca.
- **Ordinamento**: Per titolo in ordine alfabetico (`localeCompare`) o per media delle stelle, decrescente e crescente; i libri senza recensioni vanno sempre in fondo. Il criterio attivo è sottolineato e indicato allo screen reader con `aria-pressed`.
- **Contatore e "Azzera filtri"**: Il numero di libri trovati si aggiorna a ogni filtro; se nessun libro corrisponde compare un avviso con il pulsante per azzerare i filtri.
- **Barra dei filtri fissa**: Ricerca, "Mostra", ordinamento e contatore restano in cima allo schermo mentre si scorre il catalogo (`sticky-top`).
- **Pagina del libro**: Cliccando un libro si apre la sua pagina (`/libro/:asin`) con copertina, autore, media delle stelle, **prezzo di copertina**, genere, editore, anno, pagine e **descrizione**; i dati extra arrivano dalla Google Books API cercando l'ISBN del libro.
- **Recensioni nella pagina del libro**: Sotto i dettagli ci sono le recensioni (GET), il form per scriverne una nuova (POST) e il pulsante per eliminarle (DELETE); tutte le richieste passano il token personale nell'header `Authorization`. Dopo un invio o un'eliminazione la media del libro si aggiorna subito.
- **La tua lista**: Dalla pagina del libro i pulsanti "♡ Da leggere" e "✓ Letto" salvano il libro in una delle due liste (un libro sta in una sola). La pagina "La tua lista" (`/la-tua-lista`, nella navbar) mostra le due sezioni con le card; in fondo a ogni card due interruttori spostano il libro nell'altra lista o, se già attivi, lo tolgono. Nel catalogo i libri letti hanno il nastro rosso "Letto" sull'angolo e quelli da leggere un cuore. La lista è salvata nel `localStorage`.
- **Italiano e inglese**: Il pulsante in alto a destra ("EN" o "IT") cambia la lingua di tutta l'interfaccia, comprese le scritte lette solo dallo screen reader, e il formato di numeri e prezzi (4,2 → 4.2); la scelta resta salvata. Titoli, recensioni e descrizioni restano nella loro lingua.
- **Modalità accessibilità**: L'interruttore "Accessibilità" in alto a destra attiva testo più grande, il font Atkinson Hyperlegible Next, contrasto alto (testi bianchi su fondo nero, focus giallo), niente animazioni e link sottolineati. Parte accesa da sola se nel sistema è attivo "aumenta contrasto" e la scelta resta salvata.
- **Navigazione**: Gestita con React Router: il logo e "Home" riportano al catalogo, la voce attiva della navbar è sottolineata, "← Torna al catalogo" torna indietro dalla pagina del libro e gli indirizzi inesistenti mostrano "Pagina non trovata".
- **Valutazione a stelle**: Il voto si sceglie con cinque stelle cliccabili, usabili anche da tastiera, e le recensioni mostrano il voto in stelle.
- **Caricamento ed errori**: Spinner durante il caricamento, messaggio "Nessuna recensione" quando la lista è vuota, avviso con il pulsante "Riprova" in caso di errore.
- **Mostra altri**: All'inizio si vedono 24 libri (12 su mobile); il pulsante "Mostra altri" ne aggiunge altrettanti fino alla fine del catalogo.
- **Visti di recente**: Sotto il catalogo compaiono le copertine degli ultimi 6 libri aperti, salvati nel `localStorage` così da ritrovarli anche dopo aver ricaricato la pagina.

## 🛠️ Tecnologie Utilizzate

- **React 19**: Componenti a funzione con gli hook `useState`, `useEffect`, `useRef`, `useCallback` e `useContext`, e il **Context** per lingua e accessibilità (prima versione con componenti a classe).
- **Vite 8**: Server di sviluppo e build; in `vite.config.js` carica il file `.env` per le funzioni con `loadEnv`, senza metterlo nel sito.
- **Netlify Functions**: Due funzioni serverless (`netlify/functions/`) fanno da intermediarie tra il sito e le API, così token e chiave restano sul server.
- **@netlify/vite-plugin 3.2**: Con `npm run dev` fa girare in locale anche le funzioni, agli stessi indirizzi `/api/...` del sito online.
- **Bootstrap 5.3.9**: Griglia, utility e tema scuro attivato con `data-bs-theme="dark"`.
- **React Bootstrap 2.10**: Componenti `Navbar`, `Row`, `Col`, `Card`, `Form`, `InputGroup`, `ListGroup`, `Alert`, `Button` e `Spinner`.
- **React Router 8.5**: `BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink` e gli hook `useParams`, `useNavigate` e `useLocation` per le pagine del sito.
- **Strive School API (`/api/comments/`)**: Lettura, salvataggio ed eliminazione delle recensioni, con autenticazione tramite token JWT aggiunto dalla funzione `comments`; la GET senza asin restituisce tutte le recensioni, usate per calcolare le medie.
- **Google Books API (`/books/v1/volumes?q=isbn:`)**: Descrizione, autore, editore, anno e pagine di ogni libro, chiesti dalla funzione `books`; l'asin del catalogo corrisponde all'ISBN-10.
- **Google Fonts**: Cinzel Decorative per logo e titoli, Cormorant Garamond corsivo per la frase della hero, Atkinson Hyperlegible Next per la modalità accessibilità.
- **oxlint 1.94**: Controllo del codice, con le regole degli hook di React.
- **Pexels**: Foto del drago usata come sfondo della hero.
- **Vecteezy**: Draghetto delle pagine d'errore (licenza gratuita con attribuzione nel footer), convertito da EPS a SVG e colorato di rosso.

## 🚀 Come Eseguire il Progetto Locale

1. **Clona il repository e installa le dipendenze**:
   ```bash
   git clone https://github.com/lisasciacca/EpiBooks
   cd EpiBooks
   npm install
   ```

2. **Aggiungi il token per le recensioni**:
   Copia il file `.env.example`, rinominalo `.env` e incolla il tuo token personale (si trova sulla piattaforma Epicode, in Account → Integrazioni):
   ```text
   STRIVE_TOKEN=il_tuo_token
   ```
   Il file `.env` è escluso da Git tramite `.gitignore`. Le variabili **non** iniziano con `VITE_`: così Vite non le mette nel JavaScript del sito, e le leggono solo le funzioni serverless.

3. **Aggiungi la chiave di Google Books** (facoltativa, ma consigliata):
   Senza chiave, Google usa un limite giornaliero condiviso che spesso è già esaurito, e la pagina del libro mostra "Descrizione non disponibile". Per crearne una:
   - su [Google Cloud Console](https://console.cloud.google.com/) crea un progetto e attiva la **Books API** (API e servizi → Libreria);
   - in API e servizi → Credenziali crea una **Chiave API**;
   - in "Limitazioni delle applicazioni" scegli **Nessuna** (la chiamata parte dal server, non dal sito) e in "Limitazioni delle API" lascia solo la Books API;
   - aggiungila al file `.env`:
   ```text
   GOOGLE_BOOKS_KEY=la_tua_chiave
   ```

4. **Avvia il server di sviluppo**:
   ```bash
   npm run dev
   ```
   Poi apri l'indirizzo che compare nel terminale (di solito `http://localhost:5173/`). Grazie a `@netlify/vite-plugin` partono anche le funzioni `/api/comments` e `/api/books`.

Altri comandi disponibili in `package.json`: `npm run build` (versione di produzione), `npm run preview` (anteprima della build) e `npm run lint` (controllo del codice con oxlint).

---

## 🌐 Pubblicazione su Netlify

Il sito è pubblicato su Netlify all'indirizzo **[epibooks-fantasy.netlify.app](https://epibooks-fantasy.netlify.app)**: Netlify pubblica la cartella `dist` e fa girare le funzioni serverless. Per pubblicarne una copia:

1. **Collega il repository**: su Netlify, **Add new project → Import an existing project → GitHub → EpiBooks**. Comando di build (`npm run build`) e cartella da pubblicare (`dist`) sono già scritti in `netlify.toml`.
2. **Aggiungi le variabili d'ambiente**: in **Site configuration → Environment variables** inserisci `STRIVE_TOKEN` e `GOOGLE_BOOKS_KEY` (facoltativa), con "Contains secret values". Le variabili in `netlify.toml` non arrivano alle funzioni: vanno messe nel pannello.
3. **Pubblica**: Netlify costruisce e pubblica il sito; da quel momento ogni `git push` su `main` lo aggiorna da solo.

**Perché le funzioni serverless.** Le variabili `VITE_` vengono scritte da Vite dentro il JavaScript del sito, quindi chiunque potrebbe leggerle dagli strumenti per sviluppatori. Per questo il sito non chiama direttamente Strive School e Google Books: chiama `/api/comments` e `/api/books`, due funzioni che girano sul server di Netlify, aggiungono token e chiave e inoltrano la richiesta.

```text
browser ──▶ /api/comments ──▶ funzione su Netlify ──(token segreto)──▶ Strive School API
```

**Le pagine di React Router.** Su Netlify ogni indirizzo che non corrisponde a un file (`/libro/...`, `/la-tua-lista`) riceve `index.html` grazie alla regola `[[redirects]]` in `netlify.toml`; poi è React Router a mostrare la pagina giusta. Senza questa regola, ricaricando una pagina interna si avrebbe un errore 404.

---

## 📁 Struttura del progetto

```text
.
├── netlify/
│   └── functions/
│       ├── books.mjs           funzione serverless: dati del libro da Google Books, con la chiave
│       └── comments.mjs        funzione serverless: recensioni da Strive School, con il token
├── public/
│   ├── baby-dragon.svg         draghetto delle pagine d'errore (Vecteezy)
│   ├── epibooks-logo.svg       logo del drago, usato anche come favicon
│   ├── hero-dragon.jpg         foto del drago per lo sfondo della hero
│   └── mattoni-scuri.svg       pattern di mattoni dello sfondo della pagina
├── src/
│   ├── components/
│   │   ├── fixedComponents/
│   │   │   ├── Header.jsx      navbar con logo e link, pulsante lingua e interruttore accessibilità
│   │   │   └── Footer.jsx      copyright e crediti della foto e del draghetto
│   │   ├── BookCard.jsx        card di un libro con la media delle stelle (anche solo copertina)
│   │   ├── BookDetail.jsx      pagina del libro: dettagli da Google Books e recensioni
│   │   ├── Catalog.jsx         filtri, griglia, "Mostra altri" e visti di recente
│   │   ├── CommentArea.jsx     recensioni di un libro: GET, POST, DELETE e form
│   │   ├── ErrorAlert.jsx      avviso d'errore con il pulsante "Riprova"
│   │   ├── Hero.jsx            titolo e frase di benvenuto
│   │   ├── Loading.jsx         spinner di caricamento
│   │   ├── MyList.jsx          pagina "La tua lista": da leggere e letti
│   │   ├── NotFound.jsx        pagina "Pagina non trovata"
│   │   ├── RecentlyViewed.jsx  sezione "Visti di recente"
│   │   └── StarRating.jsx      media delle stelle e numero di recensioni
│   ├── data/
│   │   └── fantasy.json        i 150 libri del catalogo
│   ├── settings/
│   │   ├── SettingsContext.js  Context delle impostazioni e hook useSettings
│   │   └── SettingsProvider.jsx  stato di lingua e accessibilità, salvato nel localStorage
│   ├── App.css                 stili dei componenti e della modalità accessibilità
│   ├── App.jsx                 rotte, la tua lista e recensioni di tutti i libri per le medie
│   ├── config.js               indirizzi delle funzioni /api e header
│   ├── i18n.js                 testi dell'interfaccia in italiano e in inglese
│   ├── index.css               sfondo della pagina
│   ├── main.jsx                punto di ingresso: Bootstrap, impostazioni e router
│   ├── myList.js               lettura e salvataggio della tua lista
│   └── ratings.js              calcolo delle medie e voto in stelle
├── .env.example                modello del file .env con il token e la chiave (senza VITE_)
├── netlify.toml                build, funzioni e regola per le pagine di React Router
├── index.html                  tema scuro, favicon, Google Fonts e impostazioni salvate applicate subito
├── package.json                dipendenze e comandi
├── vite.config.js              plugin di React e di Netlify, variabili del .env per le funzioni
└── README.md                   documentazione del progetto
```

---

## 📱 Architettura, Responsive Design e Media Query

L'applicazione è una **single page application** in React con **tre pagine** gestite da React Router, senza ricaricare il sito:

- `/` → catalogo (`Hero` e `Catalog`);
- `/libro/:asin` → pagina del libro (`BookDetail`);
- `/la-tua-lista` → libri da leggere e letti (`MyList`);
- `*` → qualsiasi altro indirizzo, "Pagina non trovata" (`NotFound`).

Il sito ha anche due indirizzi di **back-end**, gestiti da funzioni serverless di Netlify e non da React Router: `/api/comments` (recensioni) e `/api/books/:isbn` (dati di Google Books). `Header` e `Footer` stanno fuori dalle rotte e restano sempre visibili. Tutto il sito è una colonna alta almeno quanto lo schermo (`d-flex flex-column min-vh-100`) con le pagine dentro un `<main>` che si allarga, così il footer resta in fondo anche nelle pagine corte. Il layout usa i breakpoint di Bootstrap:

- **Mobile (<768px)**: 2 libri per riga (3 da 576px); i filtri vanno a capo (ricerca sopra, "Mostra" e ordinamento sotto); la scritta "Accessibilità" accanto all'interruttore si nasconde sotto i 576px; "Mostra altri" carica 12 libri alla volta; nella pagina del libro la copertina sta sopra i dettagli, centrata (affiancata da 576px).
- **Tablet (768px - 991px)**: 4 libri per riga; "Mostra altri" carica 24 libri alla volta; la frase della hero diventa più grande.
- **Desktop (≥992px)**: Ricerca, "Mostra" e ordinamento su una sola riga; 5 libri per riga, 6 da 1200px.

Il numero di libri per riga è deciso dalle props della `Row` (`xs={2} sm={3} md={4} lg={5} xl={6}`), non dalla larghezza delle singole colonne.

---

## 🌳 Albero dei componenti

* **`SettingsProvider`** (`main.jsx`)
  * **`BrowserRouter`**
    * **`App`** (`App.jsx`): `<div>` a colonna con `<main>`
      * **`Header`**: `Navbar` con logo e nome in Cinzel Decorative (`Link` al catalogo), `NavLink` Home e La tua lista; a destra il pulsante lingua, l'interruttore accessibilità (`role="switch"`) e la zona `aria-live` che annuncia il cambio di lingua.
      * **`Routes`**:
        * `/` → **`Hero`** (titolo `<h1>`, linea rossa decorativa e frase di benvenuto) e **`Container`** con **`Catalog`**:
          * Barra dei filtri (`.filters-bar`): ricerca (`#search`), "Mostra" (`#show`), gruppo "Ordina per", contatore.
          * Griglia di **`BookCard`** con **`StarRating`**, il nastro "Letto" o il cuore, oppure l'avviso "Nessun libro trovato" con "Azzera filtri".
          * "Mostrati X di Y" e il pulsante "Mostra altri".
          * **`RecentlyViewed`**: `<section>` con il titolo `<h2>`, "Cancella" e le `BookCard` con la sola copertina.
        * `/libro/:asin` → **`Container`** con **`BookDetail`** (`<article>`):
          * Link "← Torna al catalogo"; se l'asin non esiste, "Libro non trovato" con il draghetto.
          * Copertina e dettagli: titolo `<h1>`, autore, **`StarRating`**, prezzo di copertina, pulsanti "Da leggere" e "Letto" (`aria-pressed`), lista `<dl>` con genere, editore, anno e pagine, descrizione (o **`Loading`**).
          * `<section>` "Recensioni" con **`CommentArea`**: form (campo `#comment`, stelle di valutazione, "Invia"), **`Loading`**, **`ErrorAlert`**, conferma e lista delle recensioni (`ListGroup`).
        * `/la-tua-lista` → **`MyList`**: titolo `<h1>` e due `<section>` ("Da leggere" e "Letti") con le **`BookCard`** e, in fondo a ogni card, i due interruttori (`children` della card).
        * `*` → **`NotFound`**: "Pagina non trovata" con il draghetto e il link al catalogo.
      * **`Footer`**: copyright con l'anno corrente, crediti della foto e del draghetto.

---

## ⚙️ Come funziona

I componenti sono tutti a funzione. Lo stato condiviso vive nel componente padre e arriva ai figli con le props (**elevazione dello stato**): i figli lo cambiano chiamando le funzioni che il padre gli passa.

1. **Router (`main.jsx` e `App.jsx`)**: `BrowserRouter` avvolge tutta l'app e legge l'indirizzo del browser; in `App`, `Routes` sceglie quale `Route` mostrare. `Link` cambia pagina senza ricaricare il sito.
2. **Medie delle stelle (`App.jsx` e `ratings.js`)**: All'avvio e a ogni ritorno al catalogo un `useEffect` fa una GET a `COMMENTS_URL` senza asin, che restituisce le recensioni di tutti i libri, comprese quelle nuove dei compagni. `useLocation` dice in quale pagina siamo (`isCatalog`) e un `useRef` (`hasLoaded`) evita di riscaricare tutto entrando nella pagina del libro; le medie vecchie restano visibili finché non arrivano le nuove. `getRatings` raggruppa le recensioni per `elementId` e calcola `{ average, count }` di ogni libro; le medie si ricalcolano a ogni render, senza un secondo stato. Nella pagina del libro, tre funzioni tengono la media allineata alla lista: `replaceBookComments` sostituisce le recensioni del libro con quelle appena scaricate da `CommentArea` (è avvolta in `useCallback` perché `CommentArea` la usa nel suo `useEffect`), mentre `addToRatings` e `removeFromRatings` aggiornano la media dopo una POST o una DELETE.
3. **Catalogo (`Catalog.jsx`)**: Riceve `ratings` e riceve anche `getStatus` e tiene con `useState` i filtri (`search`, `show`, `order`), il numero di card visibili (`visibleCount`) e i visti di recente (`recent`). A ogni render calcola `books` con due `filter` (titolo e "Mostra", che usa `getStatus`) e un `toSorted`, che non modificano `fantasy.json`, e ne mostra le prime `visibleCount` con `slice`. Nell'ordinamento per stelle i libri senza recensioni vanno in fondo e, a parità di media, decide il titolo. `selectBook` aggiorna i visti di recente e poi apre la pagina del libro con `navigate('/libro/' + asin)`, la funzione restituita da `useNavigate`.
4. **Card e stelle (`BookCard.jsx` e `StarRating.jsx`)**: La card riceve `book`, `rating`, `status`, `onSelect`, l'opzione `coverOnly` e, facoltativi, dei `children`. Al clic, o con Invio e Spazio grazie a `tabIndex`, `role="button"` e `onKeyDown` (raccolti nell'oggetto `openProps`), chiama `onSelect(book.asin)`. Con `status` mostra il nastro "Letto" o il cuore; con i `children` li mette in una barra in fondo e apre il libro solo dalla parte sopra, così i pulsanti non aprono anche il libro. `StarRating` arrotonda la media con `toStars` e mostra stelle piene e vuote, la media con una cifra decimale e il numero di recensioni.
5. **Pagina del libro (`BookDetail.jsx`)**: `useParams` legge l'asin dall'indirizzo e il libro si cerca in `fantasy.json`. Un `useEffect` chiede i dati a Google Books con un `AbortController`; la risposta si salva insieme al suo asin (`{ asin, info }`), così cambiando libro i vecchi dati non vengono mostrati e non serve azzerare lo stato dentro l'effetto. Un secondo effetto riporta la pagina in cima con `window.scrollTo(0, 0)`.
6. **Recensioni (`CommentArea.jsx`)**: Un `useEffect` con dipendenze `[asin, reloadCount, onLoaded]` fa la GET, passa le recensioni anche ad `App` con `onLoaded` e nella funzione di pulizia annulla la richiesta con un `AbortController`, così non arrivano recensioni del libro sbagliato. Il pulsante "Riprova" aumenta `reloadCount` per rieseguire l'effetto. `addComment` invia `comment`, `rate` ed `elementId` con una POST, aggiunge la risposta allo stato e chiama `onAdded`; `deleteComment` chiede conferma, fa la DELETE, toglie la recensione con `filter` e chiama `onDeleted`. `BookDetail` passa `key={asin}`: cambiando libro React ricrea il componente e il form riparte vuoto.
7. **Configurazione e funzioni serverless (`config.js` e `netlify/functions/`)**: `config.js` esporta solo gli indirizzi delle funzioni (`COMMENTS_URL = '/api/comments'`, `BOOKS_URL = '/api/books/'`) e `jsonHeaders`: nel codice del sito non c'è nessun segreto. Le funzioni hanno il loro indirizzo in `export const config` (`path` e `method`) e leggono token e chiave con `Netlify.env.get()`. `comments.mjs` controlla i dati prima di inoltrarli: legge solo libri del catalogo (importato da `fantasy.json`), aggiunge solo recensioni da 1 a 500 caratteri con voto da 1 a 5, elimina solo `_id` validi e rifiuta gli altri metodi; poi aggiunge l'header `Authorization: Bearer` e restituisce la risposta di Strive School così com'è. `books.mjs` chiede i dati a Google Books con la chiave e li fa tenere al browser per un giorno. Se alla funzione manca il token risponde 503 e `CommentArea` mostra un messaggio semplice all'utente e il dettaglio tecnico in console.
8. **Visti di recente (`RecentlyViewed.jsx`)**: Riceve i libri già pronti e restituisce `null` se la lista è vuota. La lista è salvata nel `localStorage` con la chiave `epibooks-recent` da `loadRecent` e `saveRecent`, protette da `try/catch`.
9. **La tua lista (`App.jsx`, `myList.js` e `MyList.jsx`)**: `App` tiene la lista `{ read, toRead }` con `useState(loadList)`. `getStatus(asin)` risponde `'read'`, `'toRead'` o `null`; `setBookStatus(asin, status)` toglie il libro da entrambe le liste, lo mette in cima a quella scelta (o in nessuna con `null`) e salva nel `localStorage` con la chiave `epibooks-list`. `BookDetail` e `MyList` ricevono `onStatusChange`: cliccando l'interruttore già acceso il libro esce dalla lista.
10. **Lingua e accessibilità (`settings/`, `i18n.js` e `Header.jsx`)**: `SettingsProvider` tiene `lang` e `a11y` e li fornisce a tutto il sito con il **Context**; ogni componente li legge con `useSettings()`, un hook che chiama `useContext`, senza passare props. Fornisce anche `t(chiave, valori)`, che prende il testo da `i18n.js` e sostituisce i segnaposto (`{count}`), con la versione al singolare `_one` quando `count` vale 1, e `locale` per `Intl.NumberFormat`. Due `useEffect` scrivono `lang` e `data-a11y` su `<html>` e salvano le scelte; uno script in `index.html` le applica prima che React parta, così la pagina non lampeggia. Gli stili della modalità accessibilità sono in `App.css` sotto `html[data-a11y='on']`.
11. **Componenti di servizio**: `Loading` mostra lo `Spinner` con il testo nascosto "Caricamento..." per lo screen reader; `ErrorAlert` mostra il messaggio e, come `children`, il pulsante "Riprova".

---

## 🎨 Aspetto grafico

EpiBooks ha un'atmosfera da biblioteca fantasy in un castello. Il sito usa il tema scuro di Bootstrap, con uno sfondo di mattoni grigi caldi (`oklch(0.45 0.01 50)`, fughe `oklch(0.27 0.006 50)`) coperto da una vignetta scura fissa e da una sfumatura che scurisce la parte alta della pagina. La hero mostra la foto di un drago su una torre, con un velo scuro per leggere il testo e il bordo inferiore che sfuma nello sfondo. L'accento è il rosso del drago del logo (`oklch(0.57 0.2 26)`), usato per la linea della hero, l'ordinamento attivo, il focus dei campi e le stelle. Per i caratteri, Cinzel Decorative dà il tono epico al logo e ai titoli, Cormorant Garamond corsivo rende elegante la frase della hero e il resto del testo resta nel font di Bootstrap, più leggibile. La barra dei filtri è minimale, con campi senza riquadro e solo una linea sotto. Le pagine d'errore a tutto schermo mostrano un draghetto rosso dalle linee scure. Nella modalità accessibilità il sito diventa nero e bianco, con il font Atkinson Hyperlegible Next e il focus giallo.

---

## 💿 Extra e dettagli

- **Tema scuro e sfondo di mattoni** Tema scuro di Bootstrap, pattern di mattoni disegnato apposta, vignetta e sfumatura dall'alto. Gestito da html e css.
- **Logo e favicon** Drago rosso disegnato in SVG, usato nella navbar e come icona della scheda. Gestito da html.
- **Hero con il drago** Foto ritagliata e allungata, con velo scuro, testo bianco e bordo inferiore sfumato con `mask-image`. Gestito da css.
- **Font fantasy** Cinzel Decorative per logo e titoli, Cormorant Garamond per la frase della hero, con la linea rossa decorativa. Gestito da html e css.
- **Barra dei filtri minimale** Campi senza riquadro, lente nel campo di ricerca, etichette nascoste ma lette dallo screen reader, ordinamento con link sottolineati. Gestito da jsx e css.
- **Valutazione a stelle** Stelle cliccabili nel form (radio nascosti, usabili con mouse e tastiera) e stelle nella lista delle recensioni. Gestito da jsx e css.
- **Pagine "non trovata" con il draghetto** Gli indirizzi inesistenti e gli asin che non sono nel catalogo mostrano un messaggio, il draghetto rosso e il link per tornare al catalogo. Gestito da jsx e css.
- **Nastro "Letto" e cuore** Nel catalogo i libri letti hanno un nastro rosso in diagonale sull'angolo, quelli da leggere un cuore rosso in un cerchio scuro. Gestito da jsx e css.
- **Annuncio del cambio di lingua** Lo screen reader dice "Lingua cambiata: italiano" o "Language changed: English" grazie a una zona `aria-live`. Gestito da jsx.
- **Footer in fondo** Il footer resta in fondo allo schermo anche nelle pagine corte. Gestito da jsx.
- **Mostra altri** 24 libri alla volta su schermi grandi, 12 su mobile. Gestito da jsx.
- **Visti di recente** Ultimi 6 libri aperti, salvati nel `localStorage`, con il pulsante per cancellarli. Gestito da jsx.
- **Conferme** "Recensione aggiunta!" dopo l'invio e richiesta di conferma prima di eliminare. Gestito da jsx.
- **Card usabili da tastiera** Tab per spostarsi, Invio o Spazio per aprire la pagina del libro, contorno blu ben visibile per chi naviga da tastiera. Gestito da jsx e css.
- **Animazioni delle card** Le card si alzano al passaggio del mouse; l'animazione si spegne se l'utente ha attivato "riduci movimento". Gestito da css.
- **Titoli su due righe** I titoli lunghi sono tagliati a due righe, con il titolo completo nel tooltip. Gestito da css.
- **Footer** Una riga con il copyright, con l'anno calcolato automaticamente, e i crediti della foto e del draghetto. Gestito da jsx.

---

## 📝 Convenzioni di codice

- **camelCase** per variabili, funzioni e stati: `selectBook()`, `visibleCount`, `setBookStatus()`.
- **PascalCase** per i componenti React e i loro file: `BookCard`, `CommentArea.jsx`.
- **UPPER_SNAKE_CASE** solo per le costanti di configurazione: `COMMENTS_URL`, `BOOKS_URL`, `RECENT_KEY`, `MAX_RECENT`, `LIST_KEY`, e i nomi delle variabili d'ambiente `STRIVE_TOKEN` e `GOOGLE_BOOKS_KEY`.
- **Nessun segreto nel front-end**: token e chiavi solo nelle funzioni serverless, mai in variabili `VITE_`.
- **const** di default, mai `var`; lo stato si cambia solo con le funzioni di `useState`, usando la forma con la funzione (`prev => …`) quando il nuovo valore dipende da quello vecchio.
- **Niente `setState` dentro gli effetti** quando si può evitare: il reset dei filtri sta negli handler, quello delle recensioni usa la `key` e i dati di Google Books si salvano insieme al loro asin.
- **Nessun testo scritto a mano nei componenti**: le scritte dell'interfaccia passano da `t('chiave')` e stanno tutte in `i18n.js`.
- **Nomi in inglese e commenti in italiano**, brevi, che spiegano il perché più che il cosa.

---

## ❓ FAQ

**Devo avere un token per usare il sito?**
Il catalogo, la ricerca e la pagina del libro funzionano senza. Il token serve per le recensioni e quindi anche per le medie delle stelle e l'ordinamento per stelle.

**Il mio token è visibile sul sito pubblicato?**
No. Il token sta nelle variabili d'ambiente di Netlify e lo usa solo la funzione `comments`, sul server. Nel JavaScript che arriva al browser c'è solo l'indirizzo `/api/comments`.

**Perché alcuni libri non hanno la descrizione?**
La descrizione arriva da Google Books: se manca la chiave, se il limite giornaliero è esaurito o se Google non ha una descrizione per quell'ISBN, la pagina mostra "Descrizione non disponibile".

**Perché tornando al catalogo i filtri si azzerano?**
Il catalogo viene smontato quando si apre la pagina di un libro, quindi il suo stato riparte da capo. I "Visti di recente" invece restano, perché sono salvati nel `localStorage`.

**Le recensioni sono solo mie?**
No. L'API è condivisa da tutta la classe: le recensioni scritte da chiunque sono visibili a tutti, e chiunque può eliminarle. Per questo il sito chiede conferma prima di eliminare.

**Dove vengono salvati i "Visti di recente"?**
Nel `localStorage` del browser, con la chiave `epibooks-recent`. Restano solo su quel browser e si cancellano con il pulsante "Cancella".

**Dove viene salvata "La tua lista"?**
Nel `localStorage` del browser, con la chiave `epibooks-list`: resta dopo aver ricaricato la pagina, ma solo su quel browser. Lì sono salvate anche la lingua (`epibooks-lang`) e la modalità accessibilità (`epibooks-a11y`).

**Cosa cambia con la modalità accessibilità?**
Testo più grande del 20%, font Atkinson Hyperlegible Next anche nei titoli, contrasto alto (testi bianchi su fondo nero, bordi chiari, focus giallo), niente animazioni e link sottolineati.

**Cosa viene tradotto in inglese?**
Tutta l'interfaccia, comprese le scritte lette solo dallo screen reader, e il formato di numeri e prezzi. Titoli dei libri, recensioni e descrizioni di Google Books restano nella loro lingua.

**Perché su telefono vedo meno libri alla volta?**
Su schermi più stretti di 768px "Mostra altri" carica 12 libri invece di 24, per non allungare troppo la pagina.

---

## 🔧 Risoluzione dei problemi

| Problema | Soluzione |
| :--- | :--- |
| Nella pagina del libro compare "le recensioni non sono disponibili al momento" | Manca il token: crea il file `.env` partendo da `.env.example`, incolla il token e riavvia `npm run dev`. |
| Ho aggiunto il token ma l'errore resta | Vite legge il file `.env` solo all'avvio: ferma il server con `Ctrl + C` e rilancia `npm run dev`. |
| Le card non mostrano le stelle | Le recensioni non sono arrivate: controlla il token e la connessione, poi guarda la console (F12). |
| Compare sempre "Descrizione non disponibile" | Manca la chiave di Google Books o il limite è esaurito: aggiungi `GOOGLE_BOOKS_KEY` al file `.env` (online: alle variabili d'ambiente di Netlify) e riavvia `npm run dev`. |
| In console compare "Google Books: HTTP 403" | La Books API non è attiva nel progetto di Google Cloud, oppure la chiave ha ancora la limitazione "Siti web": impostala su "Nessuna", perché la chiamata parte dal server. |
| Online le recensioni non si caricano (errore 503) | Su Netlify manca `STRIVE_TOKEN`: aggiungilo in Site configuration → Environment variables e rifai il deploy. |
| Ricaricando `/libro/...` su Netlify compare "Page not found" | Manca la regola `[[redirects]]` di `netlify.toml`: controlla che il file sia nella radice del repository. |
| Con `npm run dev` le chiamate a `/api/...` danno 404 | Manca il plugin di Netlify: lancia `npm install` (o `npm install -D @netlify/vite-plugin`) e riavvia. |
| Compare l'errore "HTTP 401" | Il token è scaduto o copiato male: copialo di nuovo dalla piattaforma Epicode. |
| I font, il nuovo sfondo o il draghetto non si vedono | Il browser usa ancora la versione in cache: ricarica con `Ctrl + F5`. |
| La tua lista è vuota su un altro browser | È normale: la lista è salvata nel `localStorage` del browser in cui l'hai creata. |
| Il sito è nero e bianco con il testo grande | È attiva la modalità accessibilità (anche da sola, se nel sistema è attivo "aumenta contrasto"): spegnila con l'interruttore in alto a destra. |
| La pagina non si aggiorna dopo una modifica | Controlla che `npm run dev` sia ancora attivo nel terminale. |
| `npm run dev` dà "vite non è riconosciuto" | Mancano le dipendenze: lancia prima `npm install`. |

---

## 🔄 Aggiornamenti

| Versione | Descrizione |
| :--- | :--- |
| **ver. 0.0.0** | Commit iniziale: progetto creato con Vite e il template React |
| **ver. 1.0.0** | Catalogo dei libri da `fantasy.json` con Header, Hero e Footer, React Bootstrap, ricerca, prezzo massimo e ordinamento |
| **ver. 1.1.0** | Recensioni in una modale con GET, POST e DELETE, token nel file `.env`, `config.js`, spinner e gestione degli errori |
| └─ **ver. 1.1.1** | UI migliorata: card usabili da tastiera, "Nessun libro trovato", conferme, barra dei filtri fissa, titoli su due righe, "Riprova" |
| **ver. 1.2.0** | Recensioni sempre visibili in una colonna laterale, componente `BookCard`, elevazione dello stato e `componentDidUpdate` |
| **ver. 2.0.0** | Conversione a componenti a funzione con gli hook; nuova grafica (tema scuro, logo, hero con il drago, font fantasy, barra minimale, modale ridisegnata con le stelle, footer); "Mostra altri" e "Visti di recente" |
| **ver. 3.0.0** | Pagina del libro con React Router e Google Books (prezzo di copertina, descrizione, recensioni), media delle stelle nelle card e ordinamento per stelle; "La tua lista" con letti e da leggere, filtro "Mostra"; italiano e inglese con il Context; modalità accessibilità; draghetto nelle pagine d'errore |

---

## 👥 Realizzato da

| Persona | Ruolo |
| :--- | :--- |
| [Lisa Irene Sciacca](https://github.com/lisasciacca) | README, React, JavaScript, CSS, grafica |
