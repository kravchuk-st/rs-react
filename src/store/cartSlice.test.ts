import { describe, expect, it } from 'vitest';
import cartReducer, { addItem, removeItem, setQuantity } from './cartSlice';

const apple = { id: 1, title: 'Apple', price: 10 };
const banana = { id: 2, title: 'Banana', price: 20 };
const filled = {
  items: [
    { ...apple, quantity: 1 },
    { ...banana, quantity: 2 },
  ],
};

describe('cartSlice', () => {
  it('adds a new product with quantity 1', () => {
    const state = cartReducer({ items: [] }, addItem(apple));

    expect(state.items).toEqual([{ ...apple, quantity: 1 }]);
  });

  it('increases quantity when the same product is added again', () => {
    const state = cartReducer(filled, addItem(apple));

    expect(state.items).toEqual([{ ...apple, quantity: 2 }, filled.items[1]]);
  });

  it('removes only the requested product', () => {
    const state = cartReducer(filled, removeItem(apple.id));

    expect(state.items).toEqual([filled.items[1]]);
  });

  it('sets a new quantity', () => {
    const state = cartReducer(filled, setQuantity({ id: banana.id, quantity: 5 }));

    expect(state.items).toEqual([filled.items[0], { ...banana, quantity: 5 }]);
  });

  it.each([0, -1])('removes the product when quantity is %i', (quantity) => {
    const state = cartReducer(filled, setQuantity({ id: apple.id, quantity }));

    expect(state.items).toEqual([filled.items[1]]);
  });

  it('ignores an unknown id', () => {
    const state = cartReducer(filled, setQuantity({ id: 99, quantity: 3 }));

    expect(state).toEqual(filled);
  });
});
