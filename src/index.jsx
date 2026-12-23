import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BrowserRouter } from "react-router-dom";
import { ModalProvider } from './hooks/ModalContext';
import { captureReferral } from './utils/referral';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Clear product history left by older versions of the storefront.
try { localStorage.removeItem('viewed_products'); } catch { }

captureReferral();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
    <ModalProvider>
      <App />
    </ModalProvider>

  </BrowserRouter>

);
