export const addToCart = (item: {
  id: number;
  name: string;
  price: number;
  thumbnail: string;
}) => ({ type: 'cart/addToCart', payload: item });

export const removeFromCart = (id: number) => ({ type: 'cart/removeFromCart', payload: id });

export const clearCart = () => ({ type: 'cart/clearCart' });

export const selectTotalItems = (state: { cart: { items: Array<{ quantity: number }> } }) =>
  state.cart.items.reduce((sum: number, item: { quantity: number }) => sum + item.quantity, 0);

export const selectTotalPrice = (state: {
  cart: { items: Array<{ price: number; quantity: number }> };
}) =>
  state.cart.items.reduce(
    (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
    0
  );
