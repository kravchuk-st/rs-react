import { addItem } from '../../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import type { Product } from '../../types';
import styles from './ProductList.module.scss';

export function ProductList() {
  const products = useAppSelector((state) => state.products.items);
  const dispatch = useAppDispatch();

  return (
    <ul className={styles.list}>
      {products.map((product: Product) => (
        <li className={styles.card} key={product.id}>
          <h3>{product.title}</h3>
          <p>${product.price.toFixed(2)}</p>
          <button className={styles.btn} type="button" onClick={() => dispatch(addItem(product))}>
            Add to Cart
          </button>
        </li>
      ))}
    </ul>
  );
}
