import { NavLink, Route, Routes } from 'react-router';
import { Cart } from './components/Cart';
import { ProductList } from './components/ProductList';
import { ThemeToggle } from './components/ThemeToggle';
import { useAppSelector } from './hooks/redux';

export function App() {
  const count = useAppSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0),
  );

  return (
    <div className="wrapper">
      <div className="header">
        <h1>Mini-shop</h1>
        <ThemeToggle />
      </div>
      <nav className="nav">
        <NavLink className="nav__link" to="/">
          Products
        </NavLink>
        <NavLink className="nav__link" to="/cart">
          Cart ({count})
        </NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>
    </div>
  );
}
