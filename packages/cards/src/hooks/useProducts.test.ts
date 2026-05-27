import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import axios from 'axios';
import { useProducts, useCategories } from './useProducts';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
};

const mockProductsResponse = {
  products: [
    {
      id: 1,
      title: 'Fresh Apple',
      description: 'A fresh apple',
      price: 1.99,
      discountPercentage: 0,
      rating: 4.5,
      stock: 100,
      brand: 'Farm',
      category: 'fruits',
      thumbnail: 'https://example.com/apple.jpg',
      images: ['https://example.com/apple.jpg'],
    },
    {
      id: 2,
      title: 'Banana',
      description: 'A fresh banana',
      price: 0.99,
      discountPercentage: 0,
      rating: 4.0,
      stock: 200,
      brand: 'Farm',
      category: 'fruits',
      thumbnail: 'https://example.com/banana.jpg',
      images: ['https://example.com/banana.jpg'],
    },
  ],
  total: 2,
  skip: 0,
  limit: 12,
};

describe('useProducts', () => {
  beforeEach(() => {
    mockedAxios.get.mockResolvedValue({ data: mockProductsResponse });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns a list of products on success', async () => {
    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const products = result.current.data?.pages[0].products;
    expect(products).toHaveLength(2);
    expect(products?.[0].title).toBe('Fresh Apple');
    expect(products?.[0].price).toBe(1.99);
    expect(products?.[0].id).toBe(1);
  });

  it('returns typed Product objects', async () => {
    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const product = result.current.data?.pages[0].products[0];
    expect(typeof product?.id).toBe('number');
    expect(typeof product?.title).toBe('string');
    expect(typeof product?.price).toBe('number');
    expect(typeof product?.thumbnail).toBe('string');
    expect(typeof product?.rating).toBe('number');
  });

  it('calls the dummyjson API with correct params', async () => {
    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockedAxios.get).toHaveBeenCalledWith(
      expect.stringContaining('products?limit=12&skip=0')
    );
  });

  it('calls the dummyjson API with category filter', async () => {
    const { result } = renderHook(() => useProducts('fruits'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockedAxios.get).toHaveBeenCalledWith(
      expect.stringContaining('products/category/fruits')
    );
  });

  it('starts in loading state', () => {
    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });
    expect(result.current.isLoading).toBe(true);
  });
});

describe('useCategories', () => {
  it('returns list of category strings from /category-list', async () => {
    mockedAxios.get.mockResolvedValue({ data: ['beauty', 'fragrances', 'furniture'] });

    const { result } = renderHook(() => useCategories(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(['beauty', 'fragrances', 'furniture']);
  });
});
