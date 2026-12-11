import { NavLink, Outlet } from 'react-router-dom';

const NAV_LINKS = [
  { to: '/classes', label: 'Classes' },
  { to: '/teachers', label: 'Teachers' },
];

function GraduationCapIcon() {
  return (
    <svg className="topbar__icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3Zm-6 9.2v4.1c0 1.7 2.7 3.7 6 3.7s6-2 6-3.7v-4.1l-6 3.3-6-3.3Z"
      />
    </svg>
  );
}

// Page shell: top bar with brand + navigation, and the current page rendered in <Outlet />
export default function Layout() {
  return (
    <>
      <header className="topbar">
        <div className="topbar__inner">
          <span className="topbar__brand">
            <GraduationCapIcon />
            School Portal
          </span>
          <nav className="topbar__nav" aria-label="Main">
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink key={to} to={to} className="topbar__link">
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
