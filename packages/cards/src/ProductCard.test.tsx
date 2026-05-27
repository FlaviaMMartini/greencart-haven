import { render, screen, fireEvent } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import ProductCard, { ProductCardSkeleton } from './ProductCard';
import { addToCart } from './__mocks__/shell/cartSlice';
import type { Product } from './types';

// moduleNameMapper in jest.config.js redirects 'shell/*' → __mocks__/shell/*

const mockProduct: Product = {
  id: 1,
  title: 'Fresh Apple',
  description: 'A fresh red apple',
  price: 1.99,
  discountPercentage: 0,
  rating: 4.5,
  stock: 100,
  brand: 'FarmFresh',
  category: 'fruits',
  thumbnail: 'https://example.com/apple.jpg',
  images: ['https://example.com/apple.jpg'],
};

const makeStore = () =>
  configureStore({
    reducer: {
      cart: (state = { items: [] }) => state,
    },
  });

const renderWithStore = (ui: React.ReactElement) => {
  const store = makeStore();
  const dispatchSpy = jest.spyOn(store, 'dispatch');
  return { ...render(<Provider store={store}>{ui}</Provider>), store, dispatchSpy };
};

describe('ProductCard', () => {
  it('renders product title', () => {
    renderWithStore(<ProductCard product={mockProduct} />);
    expect(screen.getByText('Fresh Apple')).toBeInTheDocument();
  });

  it('renders product price', () => {
    renderWithStore(<ProductCard product={mockProduct} />);
    expect(screen.getByText('$1.99')).toBeInTheDocument();
  });

  it('renders product thumbnail with correct alt text', () => {
    renderWithStore(<ProductCard product={mockProduct} />);
    const img = screen.getByAltText('Fresh Apple');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', 'https://example.com/apple.jpg');
  });

  it('dispatches addToCart when button clicked', () => {
    const { dispatchSpy } = renderWithStore(<ProductCard product={mockProduct} />);
    fireEvent.click(screen.getByRole('button', { name: /add fresh apple to cart/i }));
    expect(dispatchSpy).toHaveBeenCalledWith(
      addToCart({
        id: mockProduct.id,
        name: mockProduct.title,
        price: mockProduct.price,
        thumbnail: mockProduct.thumbnail,
      })
    );
  });

  it('renders skeleton when isLoading is true', () => {
    renderWithStore(<ProductCard product={mockProduct} isLoading />);
    expect(screen.getByRole('article', { name: /loading product/i })).toBeInTheDocument();
    expect(screen.queryByText('Fresh Apple')).not.toBeInTheDocument();
  });

  it('shows star rating', () => {
    renderWithStore(<ProductCard product={mockProduct} />);
    expect(screen.getByLabelText(/rating: 4\.5 out of 5/i)).toBeInTheDocument();
  });
});

describe('ProductCardSkeleton', () => {
  it('renders loading skeleton', () => {
    render(<ProductCardSkeleton />);
    expect(screen.getByRole('article', { name: /loading product/i })).toBeInTheDocument();
  });
});
