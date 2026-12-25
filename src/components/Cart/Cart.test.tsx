import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import cartReducer, { addItem } from '../../store/cartSlice';
import { Cart } from '.';

function renderCart() {
  const store = configureStore({ reducer: { cart: cartReducer } });
  store.dispatch(addItem({ id: 1, title: 'Apple', price: 10 }));
  render(
    <Provider store={store}>
      <Cart />
    </Provider>,
  );
  return userEvent.setup();
}

afterEach(cleanup);

describe('Cart', () => {
  it('changes quantity and total price', async () => {
    const user = renderCart();

    await user.click(screen.getByRole('button', { name: 'Increase Apple quantity' }));
    expect(screen.getByText('Total Price: $20.00')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Decrease Apple quantity' }));
    expect(screen.getByText('Total Price: $10.00')).toBeTruthy();
  });

  it('shows the empty message after removing the last item', async () => {
    const user = renderCart();

    await user.click(screen.getByRole('button', { name: 'Remove Apple' }));

    expect(screen.getByText('Your cart is empty')).toBeTruthy();
  });
});
