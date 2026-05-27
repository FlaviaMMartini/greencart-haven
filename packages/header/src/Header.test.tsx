import { render, screen, fireEvent } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import Header from './Header';

// moduleNameMapper in jest.config.js redirects 'shell/*' → __mocks__/shell/*

const cartReducer = (
  state = {
    items: [] as Array<{
      id: number;
      name: string;
      price: number;
      quantity: number;
      thumbnail: string;
    }>,
  },
  action: { type: string; payload?: unknown }
) => {
  switch (action.type) {
    case 'cart/addToCart': {
      const item = action.payload as {
        id: number;
        name: string;
        price: number;
        thumbnail: string;
      };
      const exists = state.items.find((i) => i.id === item.id);
      if (exists) {
        return {
          items: state.items.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return { items: [...state.items, { ...item, quantity: 1 }] };
    }
    case 'cart/removeFromCart':
      return { items: state.items.filter((i) => i.id !== action.payload) };
    case 'cart/clearCart':
      return { items: [] };
    default:
      return state;
  }
};

type CartItem = { id: number; name: string; price: number; quantity: number; thumbnail: string };

const makeStore = (preloadedItems: CartItem[] = []) =>
  configureStore({
    reducer: { cart: cartReducer },
    preloadedState: { cart: { items: preloadedItems } },
  });

const renderWithStore = (store = makeStore()) =>
  render(
    <Provider store={store}>
      <Header />
    </Provider>
  );

describe('Header', () => {
  it('renders navigation links', () => {
    renderWithStore();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('About')).toBeInTheDocument();
    expect(screen.getByText('Service')).toBeInTheDocument();
    expect(screen.getByText('Product')).toBeInTheDocument();
    expect(screen.getByText('Contact')).toBeInTheDocument();
  });

  it('shows badge with totalItems when cart has items', () => {
    const store = makeStore([
      { id: 1, name: 'Apple', price: 1, thumbnail: '', quantity: 3 },
    ]);
    renderWithStore(store);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('does not show badge when cart is empty', () => {
    renderWithStore();
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('opens CartModal when cart button is clicked', () => {
    renderWithStore();
    const cartBtn = screen.getByRole('button', { name: /open cart/i });
    fireEvent.click(cartBtn);
    expect(screen.getByRole('dialog', { name: /shopping cart/i })).toBeInTheDocument();
  });

  it('CartModal shows empty message when cart is empty', () => {
    renderWithStore();
    fireEvent.click(screen.getByRole('button', { name: /open cart/i }));
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('CartModal lists cart items', () => {
    const store = makeStore([
      {
        id: 1,
        name: 'Fresh Apple',
        price: 1.99,
        thumbnail: 'https://example.com/a.jpg',
        quantity: 2,
      },
    ]);
    renderWithStore(store);
    fireEvent.click(screen.getByRole('button', { name: /open cart/i }));
    expect(screen.getByText('Fresh Apple')).toBeInTheDocument();
  });

  it('closes CartModal when close button is clicked', () => {
    renderWithStore();
    fireEvent.click(screen.getByRole('button', { name: /open cart/i }));
    fireEvent.click(screen.getByRole('button', { name: /close cart/i }));
    // Modal is visually hidden via CSS transition; role dialog still rendered but aria-hidden
    const dialog = screen.queryByRole('dialog');
    expect(dialog).not.toBeInTheDocument();
  });
});
