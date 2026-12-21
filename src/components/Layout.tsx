import { NavLink, Outlet } from 'react-router';

function navClassName({ isActive }: { isActive: boolean }): string {
  return isActive ? 'nav__link nav__link--active' : 'nav__link';
}

export function Layout() {
  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Character Catalog</h1>
        <nav aria-label="Main" className="nav">
          <NavLink to="/characters?page=1" className={navClassName}>
            Characters
          </NavLink>
          <NavLink to="/about" className={navClassName}>
            About
          </NavLink>
        </nav>
      </header>
      <main className="app__main">
        <Outlet />
      </main>
    </div>
  );
}
