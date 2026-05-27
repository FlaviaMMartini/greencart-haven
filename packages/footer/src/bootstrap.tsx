import React from 'react';
import { createRoot } from 'react-dom/client';
import Footer from './Footer';
import './footer.css';

const root = createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <Footer />
  </React.StrictMode>
);
