import './App.css'
import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router'
import Container from 'react-bootstrap/Container'
import Header from './components/fixedComponents/Header.jsx'
import Footer from './components/fixedComponents/Footer.jsx'
import Hero from './components/Hero.jsx'
import Catalog from './components/Catalog.jsx'
import BookDetail from './components/BookDetail.jsx'
import NotFound from './components/NotFound.jsx'
import { COMMENTS_URL, TOKEN, authHeaders } from './config'
import { getRatings } from './ratings'

function App() {
  // Tutte le recensioni dell'API, per calcolare la media delle stelle di ogni libro.
  // null = non ancora arrivate (o errore): le card non mostrano le stelle.
  // Sta in App perché serve sia al catalogo (card e ordinamento) sia alla pagina del libro.
  const [allComments, setAllComments] = useState(null)

  // Una sola GET all'avvio: senza asin l'API restituisce le recensioni di tutti i libri.
  useEffect(() => {
    if (!TOKEN) return

    const controller = new AbortController()

    const getAllComments = async () => {
      try {
        const response = await fetch(COMMENTS_URL, { headers: authHeaders, signal: controller.signal })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        setAllComments(await response.json())
      } catch (err) {
        // Le medie sono un di più: in caso di errore lo scriviamo solo in console.
        if (err.name !== 'AbortError') console.error('Medie delle stelle non disponibili:', err.message)
      }
    }

    getAllComments()
    return () => controller.abort()
  }, [])

  // Calcolate a ogni render dalle recensioni: non serve un altro stato.
  const ratings = allComments ? getRatings(allComments) : null

  // Chiamate dalla pagina del libro dopo una POST o una DELETE, così le medie restano aggiornate.
  const addToRatings = (saved) => setAllComments((prev) => (prev ? [...prev, saved] : prev))
  const removeFromRatings = (id) => setAllComments((prev) => (prev ? prev.filter((c) => c._id !== id) : prev))

  return (
    <>
      <Header />

      {/* Routes sceglie quale Route mostrare in base all'indirizzo; Header e Footer restano sempre. */}
      <Routes>
        <Route
          path='/'
          element={
            <>
              <Hero />
              <Container className='mb-5'>
                <Catalog ratings={ratings} />
              </Container>
            </>
          }
        />
        {/* :asin è un parametro: /libro/0316389706 mostra il libro con quell'asin */}
        <Route
          path='/libro/:asin'
          element={
            <Container className='my-5'>
              <BookDetail ratings={ratings} onAdded={addToRatings} onDeleted={removeFromRatings} />
            </Container>
          }
        />
        {/* * = qualsiasi altro indirizzo */}
        <Route path='*' element={<NotFound />} />
      </Routes>

      <Footer />
    </>
  )
}

export default App
