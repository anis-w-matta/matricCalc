import React, { useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Services from './components/Services'
import MatrixOperations from './components/MatrixOperations'
import VectorSpaces from './components/VectorSpaces'
import LinearTransformations from './components/LinearTransformations'
import MatrixFactorization from './components/MatrixFactorization'
import ContactUs from './components/ContactUs'

const getInitialTheme = () => {
  const stored = localStorage.getItem('theme')
  if (stored) return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const App = () => {
  const [theme, setTheme] = useState(getInitialTheme)
  const [decimals, setDecimals] = useState(2)

  return (
    <div className='dark:bg-gray-900 relative'>
      <Navbar theme={theme} setTheme={setTheme} />
      <Hero />
      <Services />
      <MatrixOperations decimals={decimals} setDecimals={setDecimals} />
      <VectorSpaces decimals={decimals} setDecimals={setDecimals} />
      <LinearTransformations decimals={decimals} setDecimals={setDecimals} />
      <MatrixFactorization decimals={decimals} setDecimals={setDecimals} />
      <ContactUs />
    </div>
  )
}

export default App