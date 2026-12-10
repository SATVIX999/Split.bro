import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="border-t border-white/10 bg-[#050c17] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-white/10">
          <div>
            <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2.5 text-xl font-bold">
              <span className="h-8 w-8 rounded-lg bg-sky-400 text-[#07111f] flex items-center justify-center text-sm">
                <i className="fa-solid fa-wallet" />
              </span>
              <span>
                Split <strong className="text-sky-400">Bro</strong>
              </span>
            </Link>
            <p className="text-sm text-slate-400 mt-2">
              Split Smarter. Settle Faster. Built with MERN Stack.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-300">
            <Link to="/" className="hover:text-sky-400 transition">
              Home
            </Link>
            <Link to="/about" className="hover:text-sky-400 transition">
              About
            </Link>
            <Link to="/faq" className="hover:text-sky-400 transition">
              FAQ
            </Link>
            <Link to="/contact" className="hover:text-sky-400 transition">
              Contact
            </Link>
            <Link
              to={isAuthenticated ? '/groups' : '/login?redirect=/groups'}
              className="protected-group-link text-sky-400 hover:text-sky-300 transition"
            >
              Create Group
            </Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 Split Bro. All rights reserved.</p>
          <p>Built by Mayur, Satvik &amp; Shriya</p>
        </div>
      </div>
    </footer>
  );
}
