import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.jsx'
import { ShowMessage } from './components/ShowMessage.jsx'
import CustomCursor from './components/CustomCursor.jsx'
import "./styles/global-responsive.css";
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ShowMessage>
      <App />
    </ShowMessage>
    <CustomCursor/>
  </StrictMode>,
)
