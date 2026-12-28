import { CartRow } from './CartRow';
import { useAppSelector } from '../../hooks/redux';
import styles from './Cart.module.scss';

export function Cart() {
  const items = useAppSelector((state) => state.cart.items);

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <section className={styles.cart}>
      <h2>Cart</h2>
      {items.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          <ul className={styles.list}>
            {items.map((item) => (
              <CartRow key={item.id} item={item} />
            ))}
          </ul>
          <div className={styles.total}>
            <span>Total Quantity: {totalQuantity}</span>
            <span>Total Price: ${totalPrice.toFixed(2)}</span>
          </div>
        </>
      )}
    </section>
  );
}
