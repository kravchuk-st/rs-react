import type { store } from '../store';

type Product = {
  id: number;
  title: string;
  price: number;
};

type CartItem = Product & { quantity: number };

type CartState = { items: CartItem[] };

type RootState = ReturnType<typeof store.getState>;

type AppDispatch = typeof store.dispatch;

type ProductsState = { items: Product[] };

export type { Product, CartItem, CartState, RootState, AppDispatch, ProductsState };
