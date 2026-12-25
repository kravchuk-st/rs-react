import type { CartState } from '../types';

const STORAGE_KEY = 'cart';

export function loadCart(): CartState {
  const cartString = localStorage.getItem(STORAGE_KEY);
  if (!cartString) {
    return { items: [] };
  }
  try {
    const data = JSON.parse(cartString);
    return Array.isArray(data?.items) ? data : { items: [] };
  } catch {
    return { items: [] };
  }
}

export function saveCart(cart: CartState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}
