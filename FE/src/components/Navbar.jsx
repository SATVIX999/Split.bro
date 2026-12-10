import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition px-3 py-1.5 rounded-lg ${
      isActive
        ? 'text-sky-400 bg-sky-400/10'
        : 'text-slate-300 hover:text-white hover:bg-white/5'
    }`;

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07111f]/85 backdrop-blur-md">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="flex items-center gap-2.5 text-2xl font-bold tracking-tight shrink-0"
        >
          <span className="h-9 w-9 rounded-xl bg-sky-400 text-[#07111f] flex items-center justify-center text-base shadow-lg shadow-sky-500/20">
            <i className="fa-solid fa-wallet" />
          </span>
          <span>
            Split <strong className="text-sky-400">Bro</strong>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        {isAuthenticated ? (
          <div className="hidden md:flex items-center gap-2">
            <NavLink to="/dashboard" className={navLinkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/groups" className={navLinkClass}>
              Groups
            </NavLink>
            <NavLink to="/add-expense" className={navLinkClass}>
              Add Expense
            </NavLink>
            <NavLink to="/settlement" className={navLinkClass}>
              Settlement
            </NavLink>
            <NavLink to="/insights" className={navLinkClass}>
              Insights
            </NavLink>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="/#home" className="hover:text-sky-400 transition">
              Home
            </a>
            <a href="/#features" className="hover:text-sky-400 transition">
              Features
            </a>
            <a href="/#how-it-works" className="hover:text-sky-400 transition">
              How It Works
            </a>
            <Link to="/faq" className="hover:text-sky-400 transition">
              FAQ
            </Link>
          </div>
        )}

        {/* Right Side Auth / User Dropdown */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDropdownOpen((prev) => !prev);
                }}
                className="flex items-center gap-2.5 rounded-full border border-white/10 bg-slate-900/80 pl-1.5 pr-3 py-1.5 hover:border-sky-400/40 transition"
              >
                <span className="h-8 w-8 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-[#07111f] font-bold text-sm flex items-center justify-center">
                  {initial}
                </span>
                <span className="hidden sm:inline text-sm font-medium text-slate-100 max-w-[120px] truncate">
                  {user?.name || 'User'}
                </span>
                <i
                  className={`fa-solid fa-chevron-down text-xs text-slate-400 transition-transform ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl glass-card border border-white/10 shadow-2xl py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-white/10">
                    <strong className="block text-sm text-slate-100 truncate">
                      {user?.name}
                    </strong>
                    <span className="block text-xs text-sky-400 font-mono">
                      {user?.userId}
                    </span>
                  </div>

                  <div className="py-1">
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition"
                    >
                      <i className="fa-solid fa-user w-4 text-sky-400" />
                      My Profile
                    </Link>
                    <Link
                      to="/history"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition"
                    >
                      <i className="fa-solid fa-clock-rotate-left w-4 text-sky-400" />
                      Settlement History
                    </Link>
                    <Link
                      to="/insights"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition"
                    >
                      <i className="fa-solid fa-chart-pie w-4 text-sky-400" />
                      Spending Insights
                    </Link>
                    <Link
                      to="/about"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition"
                    >
                      <i className="fa-solid fa-circle-info w-4 text-sky-400" />
                      About Split Bro
                    </Link>
                    <Link
                      to="/faq"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition"
                    >
                      <i className="fa-solid fa-circle-question w-4 text-sky-400" />
                      FAQs
                    </Link>
                    <Link
                      to="/contact"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition"
                    >
                      <i className="fa-solid fa-envelope w-4 text-sky-400" />
                      Contact Team
                    </Link>
                  </div>

                  <div className="border-t border-white/10 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-rose-400 hover:bg-rose-500/10 transition text-left"
                    >
                      <i className="fa-solid fa-right-from-bracket w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-3">
              <Link
                to="/login"
                className="text-sm font-medium text-slate-200 hover:text-sky-400 px-3 py-2 transition"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#07111f] font-semibold text-sm px-4 py-2.5 transition"
              >
                Sign Up
                <i className="fa-solid fa-arrow-right text-xs" />
              </Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden h-10 w-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-slate-200"
            aria-label="Toggle navigation menu"
          >
            <i className={`fa-solid ${mobileMenuOpen ? 'fa-xmark' : 'fa-bars'}`} />
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#07111f]/95 px-4 py-4 space-y-2">
          {isAuthenticated ? (
            <>
              <NavLink
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                <span className="block py-1">Dashboard</span>
              </NavLink>
              <NavLink
                to="/groups"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                <span className="block py-1">Groups</span>
              </NavLink>
              <NavLink
                to="/add-expense"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                <span className="block py-1">Add Expense</span>
              </NavLink>
              <NavLink
                to="/settlement"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                <span className="block py-1">Settlement</span>
              </NavLink>
              <NavLink
                to="/insights"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                <span className="block py-1">Insights</span>
              </NavLink>
              <NavLink
                to="/history"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                <span className="block py-1">History</span>
              </NavLink>
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-center text-sm font-medium text-slate-200"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-sky-400 px-4 py-2.5 text-center text-sm font-semibold text-[#07111f]"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
