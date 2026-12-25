import { removeItem, setQuantity } from '../../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import styles from './Cart.module.scss';

export function Cart() {
  const items = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();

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
              <li className={styles.item} key={item.id}>
                <h3 className={styles.title}>{item.title}</h3>
                <p>${item.price.toFixed(2)}</p>
                <p>Quantity: {item.quantity}</p>
                <button
                  className={styles.btn}
                  type="button"
                  aria-label={`Decrease ${item.title} quantity`}
                  onClick={() =>
                    dispatch(setQuantity({ id: item.id, quantity: item.quantity - 1 }))
                  }
                >
                  -
                </button>
                <button
                  className={styles.btn}
                  type="button"
                  aria-label={`Increase ${item.title} quantity`}
                  onClick={() =>
                    dispatch(setQuantity({ id: item.id, quantity: item.quantity + 1 }))
                  }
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
