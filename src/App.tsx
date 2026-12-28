import { ProductList } from './components/ProductList';
import { Cart } from './components/Cart';
import { ThemeToggle } from './components/ThemeToggle';

export function App() {
  return (
    <main className="wrapper">
      <div className="header">
        <h1>Mini-shop</h1>
        <ThemeToggle />
      </div>
      <Cart />
      <ProductList />
    </main>
  );
}
