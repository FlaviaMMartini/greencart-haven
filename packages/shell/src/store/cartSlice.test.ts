import cartReducer, {
  addToCart,
  removeFromCart,
  clearCart,
  selectTotalItems,
  selectTotalPrice,
  CartItem,
} from './cartSlice';

const makeItem = (overrides: Partial<CartItem> = {}): Omit<CartItem, 'quantity'> => ({
  id: 1,
  name: 'Apple',
  price: 2.5,
  thumbnail: 'https://example.com/apple.jpg',
  ...overrides,
});

describe('cartSlice', () => {
  const emptyState = { cart: { items: [] } };

  describe('addToCart', () => {
    it('adds a new item with quantity 1', () => {
      const state = cartReducer(undefined, addToCart(makeItem()));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].quantity).toBe(1);
      expect(state.items[0].name).toBe('Apple');
    });

    it('increments quantity if item already exists', () => {
      let state = cartReducer(undefined, addToCart(makeItem()));
      state = cartReducer(state, addToCart(makeItem()));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].quantity).toBe(2);
    });

    it('adds separate entries for different products', () => {
      let state = cartReducer(undefined, addToCart(makeItem({ id: 1 })));
      state = cartReducer(state, addToCart(makeItem({ id: 2, name: 'Banana' })));
      expect(state.items).toHaveLength(2);
    });
  });

  describe('removeFromCart', () => {
    it('removes item by id', () => {
      let state = cartReducer(undefined, addToCart(makeItem({ id: 1 })));
      state = cartReducer(state, addToCart(makeItem({ id: 2, name: 'Banana' })));
      state = cartReducer(state, removeFromCart(1));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].id).toBe(2);
    });

    it('does nothing if item id not found', () => {
      let state = cartReducer(undefined, addToCart(makeItem()));
      state = cartReducer(state, removeFromCart(999));
      expect(state.items).toHaveLength(1);
    });
  });

  describe('clearCart', () => {
    it('empties the items array', () => {
      let state = cartReducer(undefined, addToCart(makeItem({ id: 1 })));
      state = cartReducer(state, addToCart(makeItem({ id: 2, name: 'Banana' })));
      state = cartReducer(state, clearCart());
      expect(state.items).toHaveLength(0);
    });
  });

  describe('selectors', () => {
    it('selectTotalItems sums all quantities', () => {
      const rootState = {
        cart: {
          items: [
            { id: 1, name: 'Apple', price: 1, thumbnail: '', quantity: 3 },
            { id: 2, name: 'Banana', price: 2, thumbnail: '', quantity: 2 },
          ],
        },
      };
      expect(selectTotalItems(rootState)).toBe(5);
    });

    it('selectTotalItems returns 0 for empty cart', () => {
      expect(selectTotalItems(emptyState)).toBe(0);
    });

    it('selectTotalPrice computes price × quantity', () => {
      const rootState = {
        cart: {
          items: [
            { id: 1, name: 'Apple', price: 2.5, thumbnail: '', quantity: 2 },
            { id: 2, name: 'Banana', price: 1.0, thumbnail: '', quantity: 3 },
          ],
        },
      };
      expect(selectTotalPrice(rootState)).toBeCloseTo(8.0);
    });

    it('selectTotalPrice returns 0 for empty cart', () => {
      expect(selectTotalPrice(emptyState)).toBe(0);
    });
  });
});
