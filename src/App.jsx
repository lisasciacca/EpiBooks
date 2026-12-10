import './App.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import Container from 'react-bootstrap/Container'
import Header from './components/fixedComponents/Header.jsx'
import Footer from './components/fixedComponents/Footer.jsx'
import BottomNav from './components/fixedComponents/BottomNav.jsx'
import Hero from './components/Hero.jsx'
import Catalog from './components/Catalog.jsx'
import BookDetail from './components/BookDetail.jsx'
import NotFound from './components/NotFound.jsx'
import MyList from './components/MyList.jsx'
import { COMMENTS_URL } from './config'
import { getRatings } from './ratings'
import { loadList, saveList } from './myList'

function App() {
  // Tutte le recensioni dell'API, per calcolare la media delle stelle di ogni libro.
  // null = non ancora arrivate (o errore): le card non mostrano le stelle.
  // Sta in App perché serve sia al catalogo (card e ordinamento) sia alla pagina del libro.
  const [allComments, setAllComments] = useState(null)

  // Stato del catalogo (filtri e card visibili): sta in App perché Catalog viene smontato
  // quando si apre un libro, e tornando indietro si ripartirebbe dalle prime card senza filtri.
  // visibleCount: null = la prima "pagina" (12 o 24 card, la calcola Catalog).
  const [catalogView, setCatalogView] = useState({ order: 'title', search: '', show: 'all', visibleCount: null })
  // Cambia solo le voci passate, tenendo le altre.
  const updateCatalogView = (changes) => setCatalogView((prev) => ({ ...prev, ...changes }))
  // Posizione dello scorrimento del catalogo: un ref, perché cambiarla non deve ridisegnare la pagina.
  const catalogScroll = useRef(0)

  // La tua lista: { read: [asin…], toRead: [asin…] }, letta dal localStorage al primo render.
  // Sta in App perché serve alle card, alla pagina del libro e alla pagina "La tua lista".
  const [myList, setMyList] = useState(loadList)

  // Stato di un libro nella lista: 'read', 'toRead' oppure null (non c'è).
  const getStatus = (asin) => {
    if (myList.read.includes(asin)) return 'read'
    if (myList.toRead.includes(asin)) return 'toRead'
    return null
  }

  // Sposta un libro: prima lo toglie da entrambe le liste (un libro sta in una sola),
  // poi, se status non è null, lo mette in cima a quella scelta. Infine salva.
  const setBookStatus = (asin, status) => {
    const next = {
      read: myList.read.filter((a) => a !== asin),
      toRead: myList.toRead.filter((a) => a !== asin),
    }
    if (status) next[status] = [asin, ...next[status]]
    setMyList(next)
    saveList(next)
  }

  // useLocation dice in quale pagina siamo: serve a ricaricare le medie ogni volta che si torna al catalogo.
  const location = useLocation()
  const isCatalog = location.pathname === '/'
  // true dopo il primo caricamento riuscito. È un ref e non uno stato: cambiarlo non deve ridisegnare la pagina.
  const hasLoaded = useRef(false)

  // GET di tutte le recensioni (senza asin l'API restituisce quelle di tutti i libri).
  // Parte all'avvio e a ogni ritorno al catalogo, così ci sono anche le recensioni nuove dei compagni.
  // Le medie vecchie restano visibili finché non arrivano quelle nuove.
  useEffect(() => {
    // Nella pagina del libro bastano le medie già caricate; si scaricano solo se il sito è stato aperto direttamente lì.
    if (!isCatalog && hasLoaded.current) return

    const controller = new AbortController()

    const getAllComments = async () => {
      try {
        const response = await fetch(COMMENTS_URL, { signal: controller.signal })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        setAllComments(await response.json())
        hasLoaded.current = true
      } catch (err) {
        // Le medie sono un di più: in caso di errore lo scriviamo solo in console.
        if (err.name !== 'AbortError') console.error('Medie delle stelle non disponibili:', err.message)
      }
    }

    getAllComments()
    return () => controller.abort()
  }, [isCatalog])

  // Calcolate a ogni render dalle recensioni: non serve un altro stato.
  const ratings = allComments ? getRatings(allComments) : null

  // Chiamate dalla pagina del libro dopo una POST o una DELETE, così le medie restano aggiornate.
  const addToRatings = (saved) => setAllComments((prev) => (prev ? [...prev, saved] : prev))
  const removeFromRatings = (id) => setAllComments((prev) => (prev ? prev.filter((c) => c._id !== id) : prev))
  // Chiamata dalla pagina del libro quando arrivano le sue recensioni aggiornate:
  // toglie quelle vecchie di quel libro e mette le nuove, così media e lista coincidono.
  // useCallback tiene la stessa funzione tra un render e l'altro: CommentArea la usa nel suo useEffect,
  // e una funzione nuova a ogni render farebbe ripartire la GET all'infinito.
  const replaceBookComments = useCallback(
    (asin, list) => setAllComments((prev) => (prev ? [...prev.filter((c) => c.elementId !== asin), ...list] : prev)),
    []
  )

  return (
    // Colonna alta almeno quanto lo schermo (min-vh-100): il main cresce (flex-grow-1)
    // e spinge il footer in fondo anche nelle pagine corte, come "Libro non trovato".
    <div className='d-flex flex-column min-vh-100'>
      <Header />

      {/* Routes sceglie quale Route mostrare in base all'indirizzo; Header e Footer restano sempre.
          <main>: lo screen reader può saltare direttamente al contenuto della pagina. */}
      <main className='flex-grow-1'>
        <Routes>
          <Route
            path='/'
            element={
              <>
                <Hero />
                <Container className='mb-5'>
                  <Catalog
                    ratings={ratings}
                    getStatus={getStatus}
                    view={catalogView}
                    onViewChange={updateCatalogView}
                    scrollPositionRef={catalogScroll}
                  />
                </Container>
              </>
            }
          />
          {/* :asin è un parametro: /libro/0316389706 mostra il libro con quell'asin */}
          <Route
            path='/libro/:asin'
            element={
              <Container className='my-5'>
                <BookDetail
                  ratings={ratings}
                  getStatus={getStatus}
                  onStatusChange={setBookStatus}
                  onLoaded={replaceBookComments}
                  onAdded={addToRatings}
                  onDeleted={removeFromRatings}
                />
              </Container>
            }
          />
          <Route
            path='/la-tua-lista'
            element={<MyList list={myList} ratings={ratings} getStatus={getStatus} onStatusChange={setBookStatus} />}
          />
          {/* * = qualsiasi altro indirizzo */}
          <Route path='*' element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
      <BottomNav />
    </div>
  )
}

export default App
