declare module 'shell/cartSlice' {
  import { CartItem } from './cartSlice-types';

  export interface CartItem {
    id: number;
    name: string;
    price: number;
    quantity: number;
    thumbnail: string;
  }

  export function addToCart(item: Omit<CartItem, 'quantity'>): { type: string; payload: Omit<CartItem, 'quantity'> };
  export function removeFromCart(id: number): { type: string; payload: number };
  export function clearCart(): { type: string };
  export function selectTotalItems(state: { cart: { items: CartItem[] } }): number;
  export function selectTotalPrice(state: { cart: { items: CartItem[] } }): number;
}

declare module 'shell/hooks' {
  import { TypedUseSelectorHook } from 'react-redux';

  interface RootState {
    cart: {
      items: Array<{
        id: number;
        name: string;
        price: number;
        quantity: number;
        thumbnail: string;
      }>;
    };
  }

  type AppDispatch = (action: unknown) => unknown;

  export const useAppDispatch: () => AppDispatch;
  export const useAppSelector: TypedUseSelectorHook<RootState>;
}

declare module 'shell/store' {
  import { Store } from '@reduxjs/toolkit';
  const store: Store;
  export default store;
}
