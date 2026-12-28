import { removeItem, setQuantity } from '../../store/cartSlice';
import { useAppDispatch } from '../../hooks/redux';
import type { CartItem } from '../../types';
import styles from './Cart.module.scss';

export function CartRow({ item }: { item: CartItem }) {
  const dispatch = useAppDispatch();

  return (
    <li className={styles.item}>
      <h3 className={styles.title}>{item.title}</h3>
      <p>${item.price.toFixed(2)}</p>
      <p>Quantity: {item.quantity}</p>
      <button
        className={styles.btn}
        type="button"
        aria-label={`Decrease ${item.title} quantity`}
        onClick={() => dispatch(setQuantity({ id: item.id, quantity: item.quantity - 1 }))}
      >
        -
      </button>
      <button
        className={styles.btn}
        type="button"
        aria-label={`Increase ${item.title} quantity`}
        onClick={() => dispatch(setQuantity({ id: item.id, quantity: item.quantity + 1 }))}
      >
        +
      </button>
      <button
        className={styles.btn}
        type="button"
        aria-label={`Remove ${item.title}`}
        onClick={() => dispatch(removeItem(item.id))}
      >
        Remove
      </button>
    </li>
  );
}
