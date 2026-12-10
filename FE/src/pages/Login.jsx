import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import AlertBanner from '../components/AlertBanner';


export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const redirectParam = searchParams.get('redirect');
  const fromPath = location.state?.from?.pathname || redirectParam || '/dashboard';

  useEffect(() => {
    const msg = searchParams.get('message');
    if (msg === 'session_expired') {
      setError('Your session expired. Please log in to continue.');
    } else if (redirectParam) {
      setError('Please log in to access that page.');
    }
  }, [redirectParam, searchParams]);

  useEffect(() => {
    if (isAuthenticated && !submitting && !demoLoading) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate, submitting, demoLoading]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!identifier.trim()) {
      setError('Email or User ID is required.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }

    setSubmitting(true);
    try {
      await login(identifier.trim(), password);
      setSuccess('Login successful! Redirecting...');
      navigate(fromPath.startsWith('/') ? fromPath : '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Incorrect email/User ID or password.');
    } finally {
      setSubmitting(false);
    }
  };

  // Explicit user-triggered demo login (never fires automatically on mount)
  const handleQuickDemoLogin = async () => {
    setError('');
    setSuccess('');
    setIdentifier('mayur@example.com');
    setPassword('Password@123');
    setDemoLoading(true);
    try {
      await login('mayur@example.com', 'Password@123');
      setSuccess('Demo login successful! Redirecting...');
      navigate(fromPath.startsWith('/') ? fromPath : '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not complete demo login.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="bg-glow bg-blue-600 -top-48 -left-40" />
      <div className="bg-glow bg-violet-600 top-64 -right-48" />

      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Left Panel */}
          <div className="hidden lg:block">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-400/10 px-3.5 py-1 text-xs font-medium text-sky-300">
              <span className="h-2 w-2 rounded-full bg-sky-400" />
              WELCOME BACK
            </span>

            <h1 className="mt-5 text-5xl font-extrabold leading-tight">
              Welcome
              <span className="block text-sky-400">Back.</span>
            </h1>

            <p className="mt-4 text-slate-400 leading-relaxed">
              Login to your Split Bro account and see exactly how much you need to pay or receive.
            </p>

            <div className="mt-8 glass-card rounded-2xl p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-sky-400/15 text-sky-400 flex items-center justify-center text-xl shrink-0">
                <i className="fa-solid fa-wallet" />
              </div>
              <div>
                <strong className="block text-sm text-slate-100">
                  Your money. Simplified.
                </strong>
                <p className="text-xs text-slate-400 mt-0.5">
                  Track expenses and settle group balances without the confusion.
                </p>
              </div>
            </div>
          </div>

          {/* Login Form Card */}
          <div className="glass-card rounded-3xl p-7 sm:p-9 border border-white/10 shadow-2xl">
            <div className="text-center mb-6">
              <div className="h-12 w-12 mx-auto rounded-2xl bg-sky-400/15 text-sky-400 flex items-center justify-center text-xl mb-3">
                <i className="fa-solid fa-right-to-bracket" />
              </div>
              <h2 className="text-2xl font-bold">Login</h2>
              <p className="text-xs text-slate-400 mt-1">
                Login using your User ID or email.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="loginId"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  User ID or Email
                </label>
                <div className="relative">
                  <i className="fa-solid fa-user absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                  <input
                    id="loginId"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter User ID or email"
                    required
                    className="w-full rounded-xl bg-slate-900/80 border border-white/10 pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="loginPassword"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <i className="fa-solid fa-lock absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                  <input
                    id="loginPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full rounded-xl bg-slate-900/80 border border-white/10 pl-10 pr-11 py-3 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1"
                    aria-label="Toggle password visibility"
                  >
                    <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`} />
                  </button>
                </div>
              </div>

              <AlertBanner type="error" message={error} onDismiss={() => setError('')} />
              <AlertBanner type="success" message={success} />

              <button
                type="submit"
                disabled={submitting || demoLoading}
                className="w-full rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-[#07111f] font-semibold py-3 text-sm flex items-center justify-center gap-2 transition"
              >
                {submitting ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" /> Authenticating...
                  </>
                ) : (
                  <>
                    Login <i className="fa-solid fa-arrow-right" />
                  </>
                )}
              </button>

              <button
                type="button"
                id="btnQuickDemoLogin"
                onClick={handleQuickDemoLogin}
                disabled={submitting || demoLoading}
                className="w-full rounded-xl bg-sky-600/90 hover:bg-sky-600 disabled:opacity-60 text-white font-semibold py-3 text-sm flex items-center justify-center gap-2 transition"
              >
                {demoLoading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" /> Signing in as Demo User...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-bolt" /> Quick Demo Login (Mayur Mittal)
                  </>
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs text-slate-500">
              <div className="flex-1 h-px bg-white/10" />
              <span>Don&apos;t have an account?</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <Link
              to="/signup"
              className="w-full rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 py-3 text-sm font-medium text-slate-200 flex items-center justify-center gap-2 transition"
            >
              Create a new account <i className="fa-solid fa-arrow-right text-xs" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
