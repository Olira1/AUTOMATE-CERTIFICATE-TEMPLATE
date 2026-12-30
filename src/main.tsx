import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './app/App'
import { AuthProvider } from './app/providers/AuthProvider'
import { DemoDataProvider } from './app/providers/DemoDataProvider'
import './styles/index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <DemoDataProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </DemoDataProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
