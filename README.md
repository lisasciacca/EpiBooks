# ![Logo EpiBooks](https://raw.githubusercontent.com/lisasciacca/EpiBooks/main/public/epibooks-logo.svg) EPIBOOKS - Catalogo di libri fantasy

Questa repository contiene il codice sorgente di **EpiBooks**, una web app in React che presenta un catalogo di 150 libri fantasy, realizzata come esercizio per il corso di sviluppo web front-end di Epicode. L'applicazione permette di cercare i libri per titolo, filtrarli e ordinarli in base alla media delle stelle, e aprire per ognuno una pagina di dettaglio con prezzo di copertina, descrizione e recensioni degli altri lettori, in cui leggere, scrivere ed eliminare recensioni tramite un'API con autenticazione a token.

![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black) ![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white) ![JavaScript ES6+](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![Bootstrap 5.3](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=flat-square&logo=bootstrap&logoColor=white) ![React Bootstrap 2.10](https://img.shields.io/badge/React_Bootstrap-2.10-41E0FD?style=flat-square&logo=reactbootstrap&logoColor=black) ![React Router 8](https://img.shields.io/badge/React_Router-8-CA4245?style=flat-square&logo=reactrouter&logoColor=white) ![Strive School API](https://img.shields.io/badge/Strive_School-API-2b2f33?style=flat-square) ![Google Books API](https://img.shields.io/badge/Google_Books-API-4285F4?style=flat-square&logo=google&logoColor=white) ![Google Fonts](https://img.shields.io/badge/Google_Fonts-4285F4?style=flat-square&logo=googlefonts&logoColor=white) ![Pexels](https://img.shields.io/badge/Pexels-05A081?style=flat-square&logo=pexels&logoColor=white) ![oxlint](https://img.shields.io/badge/oxlint-1.94-32F3E9?style=flat-square)

---

> 🟡 **Stato del progetto:** funzionalità richieste completate e funzionanti, in fase di rifinitura grafica. Questo file viene aggiornato a mano a mano che il progetto viene realizzato.

## 📑 Indice

- [Funzionalità](#-funzionalità)
- [Tecnologie Utilizzate](#️-tecnologie-utilizzate)
- [Come Eseguire il Progetto Locale](#-come-eseguire-il-progetto-locale)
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
- **Filtro per stelle**: Select "Stelle: tutte", "Almeno 3 ★", "Almeno 4 ★" e "5 ★", combinabile con la ricerca; resta disabilitata finché le recensioni non sono arrivate.
- **Ordinamento**: Per titolo in ordine alfabetico (`localeCompare`) o per media delle stelle, decrescente e crescente; i libri senza recensioni vanno sempre in fondo. Il criterio attivo è sottolineato e indicato allo screen reader con `aria-pressed`.
- **Contatore e "Azzera filtri"**: Il numero di libri trovati si aggiorna a ogni filtro; se nessun libro corrisponde compare un avviso con il pulsante per azzerare i filtri.
- **Barra dei filtri fissa**: Ricerca, stelle, ordinamento e contatore restano in cima allo schermo mentre si scorre il catalogo (`sticky-top`).
- **Pagina del libro**: Cliccando un libro si apre la sua pagina (`/libro/:asin`) con copertina, autore, media delle stelle, **prezzo di copertina**, genere, editore, anno, pagine e **descrizione**; i dati extra arrivano dalla Google Books API cercando l'ISBN del libro.
- **Recensioni nella pagina del libro**: Sotto i dettagli ci sono le recensioni (GET), il form per scriverne una nuova (POST) e il pulsante per eliminarle (DELETE); tutte le richieste passano il token personale nell'header `Authorization`. Dopo un invio o un'eliminazione la media del libro si aggiorna subito.
- **Navigazione**: Gestita con React Router: il logo e "Home" riportano al catalogo, "← Torna al catalogo" torna indietro dalla pagina del libro e gli indirizzi inesistenti mostrano "Pagina non trovata".
- **Valutazione a stelle**: Il voto si sceglie con cinque stelle cliccabili, usabili anche da tastiera, e le recensioni mostrano il voto in stelle.
- **Caricamento ed errori**: Spinner durante il caricamento, messaggio "Nessuna recensione" quando la lista è vuota, avviso con il pulsante "Riprova" in caso di errore.
- **Mostra altri**: All'inizio si vedono 24 libri (12 su mobile); il pulsante "Mostra altri" ne aggiunge altrettanti fino alla fine del catalogo.
- **Visti di recente**: Sotto il catalogo compaiono le copertine degli ultimi 6 libri aperti, salvati nel `localStorage` così da ritrovarli anche dopo aver ricaricato la pagina.

## 🛠️ Tecnologie Utilizzate

- **React 19**: Componenti a funzione con gli hook `useState`, `useEffect`, `useRef` e `useCallback` (prima versione con componenti a classe).
- **Vite 8**: Server di sviluppo e build; legge il token e la chiave di Google Books dal file `.env` tramite `import.meta.env`.
- **Bootstrap 5.3.9**: Griglia, utility e tema scuro attivato con `data-bs-theme="dark"`.
- **React Bootstrap 2.10**: Componenti `Navbar`, `Row`, `Col`, `Card`, `Form`, `InputGroup`, `ListGroup`, `Alert`, `Button` e `Spinner`.
- **React Router 8.5**: `BrowserRouter`, `Routes`, `Route`, `Link` e gli hook `useParams`, `useNavigate` e `useLocation` per le pagine del sito.
- **Strive School API (`/api/comments/`)**: Lettura, salvataggio ed eliminazione delle recensioni, con autenticazione tramite token JWT; la GET senza asin restituisce tutte le recensioni, usate per calcolare le medie.
- **Google Books API (`/books/v1/volumes?q=isbn:`)**: Descrizione, autore, editore, anno e pagine di ogni libro; l'asin del catalogo corrisponde all'ISBN-10.
- **Google Fonts**: Cinzel Decorative per logo e titoli, Cormorant Garamond corsivo per la frase della hero.
- **oxlint 1.94**: Controllo del codice, con le regole degli hook di React.
- **Pexels**: Foto del drago usata come sfondo della hero.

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
   VITE_API_TOKEN=il_tuo_token
   ```
   Il file `.env` è escluso da Git tramite `.gitignore`, quindi il token non viene pubblicato.

3. **Aggiungi la chiave di Google Books** (facoltativa, ma consigliata):
   Senza chiave, Google usa un limite giornaliero condiviso che spesso è già esaurito, e la pagina del libro mostra "Descrizione non disponibile". Per crearne una:
   - su [Google Cloud Console](https://console.cloud.google.com/) crea un progetto e attiva la **Books API** (API e servizi → Libreria);
   - in API e servizi → Credenziali crea una **Chiave API**;
   - limitala ai siti web `http://localhost:5173/*` e alla sola Books API;
   - aggiungila al file `.env`:
   ```text
   VITE_GOOGLE_BOOKS_KEY=la_tua_chiave
   ```

4. **Avvia il server di sviluppo**:
   ```bash
   npm run dev
   ```
   Poi apri l'indirizzo che compare nel terminale (di solito `http://localhost:5173/`).

Altri comandi disponibili in `package.json`: `npm run build` (versione di produzione), `npm run preview` (anteprima della build) e `npm run lint` (controllo del codice con oxlint).

---

## 📁 Struttura del progetto

```text
.
├── public/
│   ├── epibooks-logo.svg       logo del drago, usato anche come favicon
│   ├── hero-dragon.jpg         foto del drago per lo sfondo della hero
│   └── mattoni-scuri.svg       pattern di mattoni dello sfondo della pagina
├── src/
│   ├── components/
│   │   ├── fixedComponents/
│   │   │   ├── Header.jsx      navbar con logo e link
│   │   │   └── Footer.jsx      copyright e crediti della foto
│   │   ├── BookCard.jsx        card di un libro con la media delle stelle (anche solo copertina)
│   │   ├── BookDetail.jsx      pagina del libro: dettagli da Google Books e recensioni
│   │   ├── Catalog.jsx         filtri, griglia, "Mostra altri" e visti di recente
│   │   ├── CommentArea.jsx     recensioni di un libro: GET, POST, DELETE e form
│   │   ├── ErrorAlert.jsx      avviso d'errore con il pulsante "Riprova"
│   │   ├── Hero.jsx            titolo e frase di benvenuto
│   │   ├── Loading.jsx         spinner di caricamento
│   │   ├── NotFound.jsx        pagina "Pagina non trovata"
│   │   ├── RecentlyViewed.jsx  sezione "Visti di recente"
│   │   └── StarRating.jsx      media delle stelle e numero di recensioni
│   ├── data/
│   │   └── fantasy.json        i 150 libri del catalogo
│   ├── App.css                 stili dei componenti
│   ├── App.jsx                 rotte e recensioni di tutti i libri per le medie
│   ├── config.js               indirizzi delle API, token, chiave e header
│   ├── index.css               sfondo della pagina
│   ├── main.jsx                punto di ingresso, importa Bootstrap e avvia il router
│   └── ratings.js              calcolo delle medie e voto in stelle
├── .env.example                modello del file .env con il token e la chiave
├── index.html                  tema scuro, favicon e Google Fonts
├── package.json                dipendenze e comandi
└── README.md                   documentazione del progetto
```

---

## 📱 Architettura, Responsive Design e Media Query

L'applicazione è una **single page application** in React con **due pagine** gestite da React Router, senza ricaricare il sito:

- `/` → catalogo (`Hero` e `Catalog`);
- `/libro/:asin` → pagina del libro (`BookDetail`);
- `*` → qualsiasi altro indirizzo, "Pagina non trovata" (`NotFound`).

`Header` e `Footer` stanno fuori dalle rotte e restano sempre visibili. Il layout usa i breakpoint di Bootstrap:

- **Mobile (<768px)**: 2 libri per riga (3 da 576px); i filtri vanno a capo (ricerca sopra, stelle e ordinamento sotto); "Mostra altri" carica 12 libri alla volta; nella pagina del libro la copertina sta sopra i dettagli, centrata (affiancata da 576px).
- **Tablet (768px - 991px)**: 4 libri per riga; "Mostra altri" carica 24 libri alla volta; la frase della hero diventa più grande.
- **Desktop (≥992px)**: Ricerca, stelle e ordinamento su una sola riga; 5 libri per riga, 6 da 1200px.

Il numero di libri per riga è deciso dalle props della `Row` (`xs={2} sm={3} md={4} lg={5} xl={6}`), non dalla larghezza delle singole colonne.

---

## 🌳 Albero dei componenti

* **`BrowserRouter`** (`main.jsx`)
  * **`App`** (`App.jsx`)
    * **`Header`**: `Navbar` con logo e nome in Cinzel Decorative (`Link` al catalogo) e link Home, About, Browse.
    * **`Routes`**:
      * `/` → **`Hero`** (titolo `<h1>`, linea rossa decorativa e frase di benvenuto) e **`Container`** con **`Catalog`**:
        * Barra dei filtri (`.filters-bar`): ricerca (`#search`), stelle minime (`#minStars`), gruppo "Ordina per", contatore.
        * Griglia di **`BookCard`** con **`StarRating`**, oppure l'avviso "Nessun libro trovato" con "Azzera filtri".
        * "Mostrati X di Y" e il pulsante "Mostra altri".
        * **`RecentlyViewed`**: `<section>` con il titolo `<h2>`, "Cancella" e le `BookCard` con la sola copertina.
      * `/libro/:asin` → **`Container`** con **`BookDetail`** (`<article>`):
        * Link "← Torna al catalogo".
        * Copertina e dettagli: titolo `<h1>`, autore, **`StarRating`**, prezzo di copertina, lista `<dl>` con genere, editore, anno e pagine, descrizione (o **`Loading`**).
        * `<section>` "Recensioni" con **`CommentArea`**: form (campo `#comment`, stelle di valutazione, "Invia"), **`Loading`**, **`ErrorAlert`**, conferma e lista delle recensioni (`ListGroup`).
      * `*` → **`NotFound`**: "Pagina non trovata" con il link al catalogo.
    * **`Footer`**: copyright con l'anno corrente e crediti della foto.

---

## ⚙️ Come funziona

I componenti sono tutti a funzione. Lo stato condiviso vive nel componente padre e arriva ai figli con le props (**elevazione dello stato**): i figli lo cambiano chiamando le funzioni che il padre gli passa.

1. **Router (`main.jsx` e `App.jsx`)**: `BrowserRouter` avvolge tutta l'app e legge l'indirizzo del browser; in `App`, `Routes` sceglie quale `Route` mostrare. `Link` cambia pagina senza ricaricare il sito.
2. **Medie delle stelle (`App.jsx` e `ratings.js`)**: All'avvio e a ogni ritorno al catalogo un `useEffect` fa una GET a `COMMENTS_URL` senza asin, che restituisce le recensioni di tutti i libri, comprese quelle nuove dei compagni. `useLocation` dice in quale pagina siamo (`isCatalog`) e un `useRef` (`hasLoaded`) evita di riscaricare tutto entrando nella pagina del libro; le medie vecchie restano visibili finché non arrivano le nuove. `getRatings` raggruppa le recensioni per `elementId` e calcola `{ average, count }` di ogni libro; le medie si ricalcolano a ogni render, senza un secondo stato. Nella pagina del libro, tre funzioni tengono la media allineata alla lista: `replaceBookComments` sostituisce le recensioni del libro con quelle appena scaricate da `CommentArea` (è avvolta in `useCallback` perché `CommentArea` la usa nel suo `useEffect`), mentre `addToRatings` e `removeFromRatings` aggiornano la media dopo una POST o una DELETE.
3. **Catalogo (`Catalog.jsx`)**: Riceve `ratings` e tiene con `useState` i filtri (`search`, `minStars`, `order`), il numero di card visibili (`visibleCount`) e i visti di recente (`recent`). A ogni render calcola `books` con due `filter` e un `toSorted`, che non modificano `fantasy.json`, e ne mostra le prime `visibleCount` con `slice`. Nell'ordinamento per stelle i libri senza recensioni vanno in fondo e, a parità di media, decide il titolo. `selectBook` aggiorna i visti di recente e poi apre la pagina del libro con `navigate('/libro/' + asin)`, la funzione restituita da `useNavigate`.
4. **Card e stelle (`BookCard.jsx` e `StarRating.jsx`)**: La card riceve `book`, `rating`, `onSelect` e l'opzione `coverOnly`. Al clic, o con Invio e Spazio grazie a `tabIndex`, `role="button"` e `onKeyDown`, chiama `onSelect(book.asin)`. `StarRating` arrotonda la media con `toStars` e mostra stelle piene e vuote, la media con una cifra decimale e il numero di recensioni.
5. **Pagina del libro (`BookDetail.jsx`)**: `useParams` legge l'asin dall'indirizzo e il libro si cerca in `fantasy.json`. Un `useEffect` chiede i dati a Google Books con un `AbortController`; la risposta si salva insieme al suo asin (`{ asin, info }`), così cambiando libro i vecchi dati non vengono mostrati e non serve azzerare lo stato dentro l'effetto. Un secondo effetto riporta la pagina in cima con `window.scrollTo(0, 0)`.
6. **Recensioni (`CommentArea.jsx`)**: Un `useEffect` con dipendenze `[asin, reloadCount, onLoaded]` fa la GET, passa le recensioni anche ad `App` con `onLoaded` e nella funzione di pulizia annulla la richiesta con un `AbortController`, così non arrivano recensioni del libro sbagliato. Il pulsante "Riprova" aumenta `reloadCount` per rieseguire l'effetto. `addComment` invia `comment`, `rate` ed `elementId` con una POST, aggiunge la risposta allo stato e chiama `onAdded`; `deleteComment` chiede conferma, fa la DELETE, toglie la recensione con `filter` e chiama `onDeleted`. `BookDetail` passa `key={asin}`: cambiando libro React ricrea il componente e il form riparte vuoto.
7. **Configurazione (`config.js`)**: Esporta `COMMENTS_URL`, `TOKEN` (letto con `import.meta.env.VITE_API_TOKEN`), `authHeaders` con `Authorization: Bearer` e `Content-Type`, `BOOKS_URL` e `GOOGLE_KEY` (facoltativa, da `VITE_GOOGLE_BOOKS_KEY`). Se il token manca, `CommentArea` mostra un messaggio semplice all'utente e il dettaglio tecnico in console.
8. **Visti di recente (`RecentlyViewed.jsx`)**: Riceve i libri già pronti e restituisce `null` se la lista è vuota. La lista è salvata nel `localStorage` con la chiave `epibooks-recent` da `loadRecent` e `saveRecent`, protette da `try/catch`.
9. **Componenti di servizio**: `Loading` mostra lo `Spinner` con il testo nascosto "Caricamento..." per lo screen reader; `ErrorAlert` mostra il messaggio e, come `children`, il pulsante "Riprova".

---

## 🎨 Aspetto grafico

EpiBooks ha un'atmosfera da biblioteca fantasy in un castello. Il sito usa il tema scuro di Bootstrap, con uno sfondo di mattoni grigi caldi (`oklch(0.45 0.01 50)`, fughe `oklch(0.27 0.006 50)`) coperto da una vignetta scura fissa e da una sfumatura che scurisce la parte alta della pagina. La hero mostra la foto di un drago su una torre, con un velo scuro per leggere il testo e il bordo inferiore che sfuma nello sfondo. L'accento è il rosso del drago del logo (`oklch(0.57 0.2 26)`), usato per la linea della hero, l'ordinamento attivo, il focus dei campi e le stelle. Per i caratteri, Cinzel Decorative dà il tono epico al logo e ai titoli, Cormorant Garamond corsivo rende elegante la frase della hero e il resto del testo resta nel font di Bootstrap, più leggibile. La barra dei filtri è minimale, con campi senza riquadro e solo una linea sotto.

---

## 💿 Extra e dettagli

- **Tema scuro e sfondo di mattoni** Tema scuro di Bootstrap, pattern di mattoni disegnato apposta, vignetta e sfumatura dall'alto. Gestito da html e css.
- **Logo e favicon** Drago rosso disegnato in SVG, usato nella navbar e come icona della scheda. Gestito da html.
- **Hero con il drago** Foto ritagliata e allungata, con velo scuro, testo bianco e bordo inferiore sfumato con `mask-image`. Gestito da css.
- **Font fantasy** Cinzel Decorative per logo e titoli, Cormorant Garamond per la frase della hero, con la linea rossa decorativa. Gestito da html e css.
- **Barra dei filtri minimale** Campi senza riquadro, lente nel campo di ricerca, etichette nascoste ma lette dallo screen reader, ordinamento con link sottolineati. Gestito da jsx e css.
- **Valutazione a stelle** Stelle cliccabili nel form (radio nascosti, usabili con mouse e tastiera) e stelle nella lista delle recensioni. Gestito da jsx e css.
- **Pagina "non trovata"** Gli indirizzi inesistenti e gli asin che non sono nel catalogo mostrano un messaggio con il link per tornare al catalogo. Gestito da jsx.
- **Mostra altri** 24 libri alla volta su schermi grandi, 12 su mobile. Gestito da jsx.
- **Visti di recente** Ultimi 6 libri aperti, salvati nel `localStorage`, con il pulsante per cancellarli. Gestito da jsx.
- **Conferme** "Recensione aggiunta!" dopo l'invio e richiesta di conferma prima di eliminare. Gestito da jsx.
- **Card usabili da tastiera** Tab per spostarsi, Invio o Spazio per aprire la pagina del libro, contorno blu ben visibile per chi naviga da tastiera. Gestito da jsx e css.
- **Animazioni delle card** Le card si alzano al passaggio del mouse; l'animazione si spegne se l'utente ha attivato "riduci movimento". Gestito da css.
- **Titoli su due righe** I titoli lunghi sono tagliati a due righe, con il titolo completo nel tooltip. Gestito da css.
- **Footer** Una riga con il copyright, con l'anno calcolato automaticamente, e i crediti della foto. Gestito da jsx.

---

## 📝 Convenzioni di codice

- **camelCase** per variabili, funzioni e stati: `selectBook()`, `visibleCount`, `minStars`.
- **PascalCase** per i componenti React e i loro file: `BookCard`, `CommentArea.jsx`.
- **UPPER_SNAKE_CASE** solo per le costanti di configurazione: `COMMENTS_URL`, `BOOKS_URL`, `TOKEN`, `GOOGLE_KEY`, `RECENT_KEY`, `MAX_RECENT`.
- **const** di default, mai `var`; lo stato si cambia solo con le funzioni di `useState`, usando la forma con la funzione (`prev => …`) quando il nuovo valore dipende da quello vecchio.
- **Niente `setState` dentro gli effetti** quando si può evitare: il reset dei filtri sta negli handler, quello delle recensioni usa la `key` e i dati di Google Books si salvano insieme al loro asin.
- **Nomi in inglese e commenti in italiano**, brevi, che spiegano il perché più che il cosa.

---

## ❓ FAQ

**Devo avere un token per usare il sito?**
Il catalogo, la ricerca e la pagina del libro funzionano senza. Il token serve per le recensioni e quindi anche per le medie delle stelle, il filtro e l'ordinamento per stelle.

**Perché alcuni libri non hanno la descrizione?**
La descrizione arriva da Google Books: se manca la chiave, se il limite giornaliero è esaurito o se Google non ha una descrizione per quell'ISBN, la pagina mostra "Descrizione non disponibile".

**Perché tornando al catalogo i filtri si azzerano?**
Il catalogo viene smontato quando si apre la pagina di un libro, quindi il suo stato riparte da capo. I "Visti di recente" invece restano, perché sono salvati nel `localStorage`.

**Le recensioni sono solo mie?**
No. L'API è condivisa da tutta la classe: le recensioni scritte da chiunque sono visibili a tutti, e chiunque può eliminarle. Per questo il sito chiede conferma prima di eliminare.

**Dove vengono salvati i "Visti di recente"?**
Nel `localStorage` del browser, con la chiave `epibooks-recent`. Restano solo su quel browser e si cancellano con il pulsante "Cancella".

**Perché su telefono vedo meno libri alla volta?**
Su schermi più stretti di 768px "Mostra altri" carica 12 libri invece di 24, per non allungare troppo la pagina.

---

## 🔧 Risoluzione dei problemi

| Problema | Soluzione |
| :--- | :--- |
| Nella pagina del libro compare "le recensioni non sono disponibili al momento" | Manca il token: crea il file `.env` partendo da `.env.example`, incolla il token e riavvia `npm run dev`. |
| Ho aggiunto il token ma l'errore resta | Vite legge il file `.env` solo all'avvio: ferma il server con `Ctrl + C` e rilancia `npm run dev`. |
| Le card non mostrano le stelle e il filtro "Stelle" è disabilitato | Le recensioni non sono arrivate: controlla il token e la connessione, poi guarda la console (F12). |
| Compare sempre "Descrizione non disponibile" | Manca la chiave di Google Books o il limite è esaurito: aggiungi `VITE_GOOGLE_BOOKS_KEY` al file `.env` e riavvia `npm run dev`. |
| In console compare "Google Books: HTTP 403" | La Books API non è attiva nel progetto di Google Cloud, oppure le limitazioni della chiave non includono `http://localhost:5173/*`. |
| Compare l'errore "HTTP 401" | Il token è scaduto o copiato male: copialo di nuovo dalla piattaforma Epicode. |
| I font fantasy o il nuovo sfondo non si vedono | Il browser usa ancora la versione in cache: ricarica con `Ctrl + F5`. |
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

---

## 👥 Realizzato da

| Persona | Ruolo |
| :--- | :--- |
| [Lisa Irene Sciacca](https://github.com/lisasciacca) | README, React, JavaScript, CSS, grafica |
