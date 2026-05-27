import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useAppDispatch } from './store/hooks';
import { addToCart } from './store/cartSlice';

declare const process: { env: Record<string, string | undefined> };
const API_BASE =
  (typeof process !== 'undefined' && process.env.REACT_APP_API_BASE_URL) ||
  'https://dummyjson.com';

interface ApiCartProduct {
  id: number;
  title: string;
  price: number;
  quantity: number;
  thumbnail: string;
}

interface ApiCart {
  id: number;
  products: ApiCartProduct[];
}

const CartLoader = () => {
  const dispatch = useAppDispatch();
  const seeded = useRef(false);

  const { data: cart } = useQuery<ApiCart>({
    queryKey: ['initialCart'],
    queryFn: async () => {
      const { data } = await axios.get<ApiCart>(`${API_BASE}/carts/1`);
      return data;
    },
    staleTime: Infinity,
  });

  useEffect(() => {
    if (cart?.products && !seeded.current) {
      seeded.current = true;
      cart.products.forEach((product) => {
        for (let i = 0; i < product.quantity; i++) {
          dispatch(
            addToCart({
              id: product.id,
              name: product.title,
              price: product.price,
              thumbnail: product.thumbnail,
            })
          );
        }
      });
    }
  }, [cart, dispatch]);

  return null;
};

export default CartLoader;
