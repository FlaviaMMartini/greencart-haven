import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import type { Cart } from '../types';

declare const process: { env: Record<string, string | undefined> };
const API_BASE =
  (typeof process !== 'undefined' && process.env.REACT_APP_API_BASE_URL) ||
  'https://dummyjson.com';

export const useCart = (cartId = 1) => {
  return useQuery<Cart>({
    queryKey: ['cart', cartId],
    queryFn: async () => {
      const { data } = await axios.get<Cart>(`${API_BASE}/carts/${cartId}`);
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
};
