# ![Logo EpiBooks](https://raw.githubusercontent.com/lisasciacca/EpiBooks/main/public/epibooks-logo.svg) EPIBOOKS - Catalogo di libri fantasy

Questa repository contiene il codice sorgente di **EpiBooks**, una web app in React che presenta un catalogo di 150 libri fantasy, realizzata come esercizio per il corso di sviluppo web front-end di Epicode. L'applicazione permette di cercare i libri per titolo, filtrarli per prezzo, ordinarli e aprire per ognuno una finestra con le recensioni degli altri lettori, in cui leggere, scrivere ed eliminare recensioni tramite un'API con autenticazione a token.

![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black) ![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white) ![JavaScript ES6+](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![Bootstrap 5.3](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=flat-square&logo=bootstrap&logoColor=white) ![React Bootstrap 2.10](https://img.shields.io/badge/React_Bootstrap-2.10-41E0FD?style=flat-square&logo=reactbootstrap&logoColor=black) ![Strive School API](https://img.shields.io/badge/Strive_School-API-2b2f33?style=flat-square) ![Google Fonts](https://img.shields.io/badge/Google_Fonts-4285F4?style=flat-square&logo=googlefonts&logoColor=white) ![Pexels](https://img.shields.io/badge/Pexels-05A081?style=flat-square&logo=pexels&logoColor=white) ![oxlint](https://img.shields.io/badge/oxlint-1.94-32F3E9?style=flat-square)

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

- **Catalogo**: I 150 libri del file `fantasy.json` sono mostrati in una griglia di card con copertina, titolo e prezzo in euro; da 2 libri per riga su telefono fino a 6 su schermi grandi.
- **Ricerca per titolo**: Campo di ricerca controllato che filtra i libri mentre si scrive, senza distinguere maiuscole e minuscole.
- **Prezzo massimo**: Select con i limiti "Fino a 10 €", "Fino a 15 €" e "Fino a 20 €", combinabile con la ricerca.
- **Ordinamento**: Per titolo in ordine alfabetico (`localeCompare`) o per prezzo crescente e decrescente; il criterio attivo è sottolineato e indicato allo screen reader con `aria-pressed`.
- **Contatore e "Azzera filtri"**: Il numero di libri trovati si aggiorna a ogni filtro; se nessun libro corrisponde compare un avviso con il pulsante per azzerare i filtri.
- **Barra dei filtri fissa**: Ricerca, prezzo, ordinamento e contatore restano in cima allo schermo mentre si scorre il catalogo (`sticky-top`).
- **Libro selezionato**: Il libro cliccato viene evidenziato con una linea rossa sotto la card e resta evidenziato anche dopo aver chiuso le recensioni.
- **Recensioni in una modale**: Cliccando un libro si apre una finestra con le sue recensioni (GET), il form per scriverne una nuova (POST) e il pulsante per eliminarle (DELETE); tutte le richieste passano il token personale nell'header `Authorization`.
- **Valutazione a stelle**: Il voto si sceglie con cinque stelle cliccabili, usabili anche da tastiera, e le recensioni mostrano il voto in stelle.
- **Caricamento ed errori**: Spinner durante il caricamento, messaggio "Nessuna recensione" quando la lista è vuota, avviso con il pulsante "Riprova" in caso di errore.
- **Mostra altri**: All'inizio si vedono 24 libri (12 su mobile); il pulsante "Mostra altri" ne aggiunge altrettanti fino alla fine del catalogo.
- **Visti di recente**: Sotto il catalogo compaiono le copertine degli ultimi 6 libri aperti, salvati nel `localStorage` così da ritrovarli anche dopo aver ricaricato la pagina.

## 🛠️ Tecnologie Utilizzate

- **React 19**: Componenti a funzione con gli hook `useState`, `useEffect` e `useRef` (prima versione con componenti a classe).
- **Vite 8**: Server di sviluppo e build; legge il token dal file `.env` tramite `import.meta.env`.
- **Bootstrap 5.3.9**: Griglia, utility e tema scuro attivato con `data-bs-theme="dark"`.
- **React Bootstrap 2.10**: Componenti `Navbar`, `Row`, `Col`, `Card`, `Form`, `InputGroup`, `Modal`, `ListGroup`, `Alert`, `Button` e `Spinner`.
- **Strive School API (`/api/comments/`)**: Lettura, salvataggio ed eliminazione delle recensioni, con autenticazione tramite token JWT.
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

3. **Avvia il server di sviluppo**:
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
│   │   ├── BookCard.jsx        card di un libro (anche solo copertina)
│   │   ├── Catalog.jsx         filtri, griglia, "Mostra altri", visti di recente e modale
│   │   ├── CommentArea.jsx     recensioni di un libro: GET, POST, DELETE e form
│   │   ├── ErrorAlert.jsx      avviso d'errore con il pulsante "Riprova"
│   │   ├── Hero.jsx            titolo e frase di benvenuto
│   │   ├── Loading.jsx         spinner di caricamento
│   │   └── RecentlyViewed.jsx  sezione "Visti di recente"
│   ├── data/
│   │   └── fantasy.json        i 150 libri del catalogo
│   ├── App.css                 stili dei componenti
│   ├── App.jsx                 struttura della pagina
│   ├── config.js               indirizzo dell'API, token e header
│   ├── index.css               sfondo della pagina
│   └── main.jsx                punto di ingresso, importa Bootstrap
├── .env.example                modello del file .env con il token
├── index.html                  tema scuro, favicon e Google Fonts
├── package.json                dipendenze e comandi
└── README.md                   documentazione del progetto
```

---

## 📱 Architettura, Responsive Design e Media Query

L'applicazione è una **single page** in React: `App` mette in fila `Header`, `Hero`, `Catalog` e `Footer`, e le recensioni si aprono in una modale sopra la pagina. Il layout usa i breakpoint di Bootstrap:

- **Mobile (<768px)**: 2 libri per riga (3 da 576px); i filtri vanno a capo (ricerca sopra, prezzo e ordinamento sotto); "Mostra altri" carica 12 libri alla volta; nella modale la copertina è nascosta e restano le recensioni.
- **Tablet (768px - 991px)**: 4 libri per riga; "Mostra altri" carica 24 libri alla volta; nella modale la copertina compare a destra delle recensioni; la frase della hero diventa più grande.
- **Desktop (≥992px)**: Ricerca, prezzo e ordinamento su una sola riga; 5 libri per riga, 6 da 1200px.

Il numero di libri per riga è deciso dalle props della `Row` (`xs={2} sm={3} md={4} lg={5} xl={6}`), non dalla larghezza delle singole colonne.

---

## 🌳 Albero dei componenti

* **`App`** (`App.jsx`)
  * **`Header`**: `Navbar` con logo, nome in Cinzel Decorative e link Home, About, Browse.
  * **`Hero`**: `<section class="hero">` con il titolo `<h1>`, la linea rossa decorativa e la frase di benvenuto.
  * **`Container`** con **`Catalog`**:
    * Barra dei filtri (`.filters-bar`): ricerca (`#search`), prezzo massimo (`#maxPrice`), gruppo "Ordina per", contatore.
    * Griglia di **`BookCard`**, oppure l'avviso "Nessun libro trovato" con "Azzera filtri".
    * "Mostrati X di Y" e il pulsante "Mostra altri".
    * **`RecentlyViewed`**: `<section>` con il titolo `<h2>`, "Cancella" e le `BookCard` con la sola copertina.
    * **`Modal`** delle recensioni, con l'intestazione e **`CommentArea`**:
      * `Modal.Body`: **`Loading`**, **`ErrorAlert`**, conferma, lista delle recensioni (`ListGroup`) e copertina.
      * `Modal.Footer`: form con il campo `#comment`, le stelle di valutazione e "Invia".
  * **`Footer`**: copyright con l'anno corrente e crediti della foto.

---

## ⚙️ Come funziona

I componenti sono tutti a funzione. Lo stato condiviso vive in `Catalog` e arriva ai figli con le props (**elevazione dello stato**): i figli lo cambiano chiamando le funzioni che il padre gli passa.

1. **Catalogo (`Catalog.jsx`)**: Tiene con `useState` i filtri (`search`, `maxPrice`, `order`), il libro selezionato (`selected`), l'apertura della modale (`showReviews`), il numero di card visibili (`visibleCount`) e i visti di recente (`recent`). A ogni render calcola `books` con due `filter` e un `toSorted`, che non modificano `fantasy.json`, e ne mostra le prime `visibleCount` con `slice`. Quando cambia un filtro, il conteggio torna alla prima "pagina" direttamente nell'handler. `selectBook` seleziona il libro, apre la modale e aggiorna i visti di recente; `getPageSize` legge la larghezza della finestra per caricare 12 o 24 card.
2. **Card (`BookCard.jsx`)**: Riceve `book`, `isSelected`, `onSelect` e l'opzione `coverOnly`. Al clic, o con Invio e Spazio grazie a `tabIndex`, `role="button"` e `onKeyDown`, chiama `onSelect(book.asin)` per avvisare il padre.
3. **Recensioni (`CommentArea.jsx`)**: Restituisce il corpo e il piede della modale. Un `useEffect` con dipendenze `[asin, reloadCount]` fa la GET (come `componentDidMount` e `componentDidUpdate`) e nella funzione di pulizia annulla la richiesta con un `AbortController` (come `componentWillUnmount`), così non arrivano recensioni del libro sbagliato. Il pulsante "Riprova" aumenta `reloadCount` per rieseguire l'effetto. `addComment` invia `comment`, `rate` ed `elementId` con una POST e aggiunge la risposta allo stato; `deleteComment` chiede conferma, fa la DELETE e toglie la recensione con `filter`. `Catalog` passa `key={selected}`: cambiando libro React ricrea il componente e il form riparte vuoto.
4. **Configurazione (`config.js`)**: Esporta `COMMENTS_URL`, `TOKEN` (letto con `import.meta.env.VITE_API_TOKEN`) e `authHeaders` con `Authorization: Bearer` e `Content-Type`. Se il token manca, `CommentArea` mostra un messaggio semplice all'utente e il dettaglio tecnico in console.
5. **Visti di recente (`RecentlyViewed.jsx`)**: Riceve i libri già pronti e restituisce `null` se la lista è vuota. La lista è salvata nel `localStorage` con la chiave `epibooks-recent` da `loadRecent` e `saveRecent`, protette da `try/catch`.
6. **Componenti di servizio**: `Loading` mostra lo `Spinner` con il testo nascosto "Caricamento..." per lo screen reader; `ErrorAlert` mostra il messaggio e, come `children`, il pulsante "Riprova".

---

## 🎨 Aspetto grafico

EpiBooks ha un'atmosfera da biblioteca fantasy in un castello. Il sito usa il tema scuro di Bootstrap, con uno sfondo di mattoni grigi caldi (`oklch(0.45 0.01 50)`, fughe `oklch(0.27 0.006 50)`) coperto da una vignetta scura fissa e da una sfumatura che scurisce la parte alta della pagina. La hero mostra la foto di un drago su una torre, con un velo scuro per leggere il testo e il bordo inferiore che sfuma nello sfondo. L'accento è il rosso del drago del logo (`oklch(0.57 0.2 26)`), usato per la linea della hero, l'ordinamento attivo, il focus dei campi, il libro selezionato e le stelle. Per i caratteri, Cinzel Decorative dà il tono epico al logo e ai titoli, Cormorant Garamond corsivo rende elegante la frase della hero e il resto del testo resta nel font di Bootstrap, più leggibile. La barra dei filtri è minimale, con campi senza riquadro e solo una linea sotto.

---

## 💿 Extra e dettagli

- **Tema scuro e sfondo di mattoni** Tema scuro di Bootstrap, pattern di mattoni disegnato apposta, vignetta e sfumatura dall'alto. Gestito da html e css.
- **Logo e favicon** Drago rosso disegnato in SVG, usato nella navbar e come icona della scheda. Gestito da html.
- **Hero con il drago** Foto ritagliata e allungata, con velo scuro, testo bianco e bordo inferiore sfumato con `mask-image`. Gestito da css.
- **Font fantasy** Cinzel Decorative per logo e titoli, Cormorant Garamond per la frase della hero, con la linea rossa decorativa. Gestito da html e css.
- **Barra dei filtri minimale** Campi senza riquadro, lente nel campo di ricerca, etichette nascoste ma lette dallo screen reader, ordinamento con link sottolineati. Gestito da jsx e css.
- **Valutazione a stelle** Stelle cliccabili nel form (radio nascosti, usabili con mouse e tastiera) e stelle nella lista delle recensioni. Gestito da jsx e css.
- **Modale ridisegnata** Recensioni a sinistra, copertina a destra e form fisso in basso; la X resta sempre in alto a destra. Gestito da jsx e css.
- **Mostra altri** 24 libri alla volta su schermi grandi, 12 su mobile. Gestito da jsx.
- **Visti di recente** Ultimi 6 libri aperti, salvati nel `localStorage`, con il pulsante per cancellarli. Gestito da jsx.
- **Conferme** "Recensione aggiunta!" dopo l'invio e richiesta di conferma prima di eliminare. Gestito da jsx.
- **Card usabili da tastiera** Tab per spostarsi, Invio o Spazio per aprire le recensioni, contorno blu ben visibile per chi naviga da tastiera. Gestito da jsx e css.
- **Animazioni delle card** Le card si alzano al passaggio del mouse; l'animazione si spegne se l'utente ha attivato "riduci movimento". Gestito da css.
- **Titoli su due righe** I titoli lunghi sono tagliati a due righe, con il titolo completo nel tooltip. Gestito da css.
- **Footer** Una riga con il copyright, con l'anno calcolato automaticamente, e i crediti della foto. Gestito da jsx.

---

## 📝 Convenzioni di codice

- **camelCase** per variabili, funzioni e stati: `selectedBook`, `selectBook()`, `visibleCount`.
- **PascalCase** per i componenti React e i loro file: `BookCard`, `CommentArea.jsx`.
- **UPPER_SNAKE_CASE** solo per le costanti di configurazione: `COMMENTS_URL`, `TOKEN`, `RECENT_KEY`, `MAX_RECENT`.
- **const** di default, mai `var`; lo stato si cambia solo con le funzioni di `useState`, usando la forma con la funzione (`prev => …`) quando il nuovo valore dipende da quello vecchio.
- **Niente `setState` dentro gli effetti** quando si può evitare: il reset dei filtri sta negli handler e quello della modale usa la `key`.
- **Nomi in inglese e commenti in italiano**, brevi, che spiegano il perché più che il cosa.

---

## ❓ FAQ

**Devo avere un token per usare il sito?**
Il catalogo, la ricerca e i filtri funzionano senza. Il token serve solo per leggere e scrivere le recensioni.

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
| Nella modale compare "le recensioni non sono disponibili al momento" | Manca il token: crea il file `.env` partendo da `.env.example`, incolla il token e riavvia `npm run dev`. |
| Ho aggiunto il token ma l'errore resta | Vite legge il file `.env` solo all'avvio: ferma il server con `Ctrl + C` e rilancia `npm run dev`. |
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
