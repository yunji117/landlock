import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import './config/firebase' // Firebase 초기화

createRoot(document.getElementById('root')!).render(
  <App />
)
