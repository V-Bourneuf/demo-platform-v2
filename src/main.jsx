import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';
import { CredentialsProvider } from './context/CredentialsContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CredentialsProvider>
      <App />
    </CredentialsProvider>
  </React.StrictMode>
);
