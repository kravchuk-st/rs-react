import { afterEach, describe, expect, it } from 'vitest';
import { loadCart, saveCart } from './storage';

const empty = { items: [] };

afterEach(() => localStorage.clear());

describe('cart storage', () => {
  it('returns an empty cart when nothing is saved', () => {
    expect(loadCart()).toEqual(empty);
  });

  it('restores a saved cart', () => {
    const cart = { items: [{ id: 1, title: 'Apple', price: 10, quantity: 2 }] };

    saveCart(cart);

    expect(loadCart()).toEqual(cart);
  });

  it.each(['not json', 'null', '{}'])('returns an empty cart for %s', (value) => {
    localStorage.setItem('cart', value);

    expect(loadCart()).toEqual(empty);
  });
});
