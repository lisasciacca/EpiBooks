
import './App.css'
import Container from 'react-bootstrap/Container'
import Header from './components/fixedComponents/Header.jsx'
import Footer from './components/fixedComponents/Footer.jsx'
import Hero from './components/Hero.jsx'
import Catalog from './components/Catalog.jsx'


function App() {
  return (
    <>
      <Header />
      <Hero />
      <Container className='mb-5'>
        <Catalog />
      </Container >

      <Footer />
    </>
  )
}

export default App