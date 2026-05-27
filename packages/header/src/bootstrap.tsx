import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import Header from './Header';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] as Array<{ id: number; name: string; price: number; quantity: number; thumbnail: string }> },
  reducers: {
    addToCart(state, action) {
      const existing = state.items.find((i) => i.id === action.payload.id);
      if (existing) existing.quantity += 1;
      else state.items.push({ ...action.payload, quantity: 1 });
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

const devStore = configureStore({ reducer: { cart: cartSlice.reducer } });

const root = createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <Provider store={devStore}>
      <Header />
    </Provider>
  </React.StrictMode>
);
