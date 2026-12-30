import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/holtwood-one-sc/latin-400.css'
import '@fontsource/zilla-slab/latin-500.css'
import '@fontsource/zilla-slab/latin-700.css'
import './styles.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
