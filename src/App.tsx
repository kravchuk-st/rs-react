import { NavLink, Route, Routes } from 'react-router';
import { Cart } from './components/Cart';
import { ProductList } from './components/ProductList';
import { ThemeToggle } from './components/ThemeToggle';
import { CartLink } from './components/CartLink';

export function App() {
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
        <CartLink />
      </nav>
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>
    </div>
  );
}
