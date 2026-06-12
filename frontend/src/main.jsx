import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// ✅ Fix Bug 3 : StrictMode retiré (incompatible avec MediaPipe)
createRoot(document.getElementById('root')).render(
  <App />
)