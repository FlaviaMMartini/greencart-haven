import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import axios from 'axios';
import type { Product, ProductsResponse } from '../types';

declare const process: { env: Record<string, string | undefined> };
const API_BASE =
  (typeof process !== 'undefined' && process.env.REACT_APP_API_BASE_URL) ||
  'https://dummyjson.com';
const PAGE_SIZE = 12;

export const useProducts = (category?: string) => {
  return useInfiniteQuery<ProductsResponse>({
    queryKey: ['products', category],
    queryFn: async ({ pageParam = 0 }) => {
      const skip = (pageParam as number) * PAGE_SIZE;
      const url = category
        ? `${API_BASE}/products/category/${category}?limit=${PAGE_SIZE}&skip=${skip}`
        : `${API_BASE}/products?limit=${PAGE_SIZE}&skip=${skip}`;
      const { data } = await axios.get<ProductsResponse>(url);
      return data;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.skip + lastPage.products.length;
      return loaded < lastPage.total ? Math.floor(loaded / PAGE_SIZE) : undefined;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useCategories = () => {
  return useQuery<string[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await axios.get<string[]>(`${API_BASE}/products/category-list`);
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export type { Product };
