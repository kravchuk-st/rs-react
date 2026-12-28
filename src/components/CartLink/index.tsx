import { NavLink } from 'react-router';
import { useAppSelector } from '../../hooks/redux';

export function CartLink() {
  const items = useAppSelector((state) => state.cart.items);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <NavLink className="nav__link" to="/cart">
      Cart ({totalQuantity}) · ${totalPrice.toFixed(2)}
    </NavLink>
  );
}
