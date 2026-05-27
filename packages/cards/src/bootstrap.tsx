import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { configureStore } from '@reduxjs/toolkit';
import Cards from './Cards';
import './cards.css';

const devStore = configureStore({ reducer: {} });
const queryClient = new QueryClient();

const root = createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <Provider store={devStore}>
      <QueryClientProvider client={queryClient}>
        <Cards />
      </QueryClientProvider>
    </Provider>
  </React.StrictMode>
);
