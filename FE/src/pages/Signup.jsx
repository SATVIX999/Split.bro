import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import AlertBanner from '../components/AlertBanner';


export default function Signup() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !submitting) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate, submitting]);

  const passwordChecks = {
    length: password.length >= 6,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    symbol: /[_\W]/.test(password),
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccess('');

    const errs = {};
    if (name.trim().length < 2) {
      errs.name = 'Enter a valid name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (userId.trim() && !/^[A-Za-z0-9_]{3,20}$/.test(userId.trim())) {
      errs.userId = 'User ID must be 3-20 characters (letters, numbers, underscore).';
    }
    if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters long.';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        userId: userId.trim().toUpperCase(),
        password,
      });
      setSuccess('Account created successfully! Redirecting...');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="bg-glow bg-blue-600 -top-48 -left-40" />
      <div className="bg-glow bg-violet-600 top-64 -right-48" />

      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Left Benefits Panel */}
          <div className="hidden lg:block">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-400/10 px-3.5 py-1 text-xs font-medium text-sky-300">
              <span className="h-2 w-2 rounded-full bg-sky-400" />
              SMART EXPENSE MANAGEMENT
            </span>

            <h1 className="mt-5 text-5xl font-extrabold leading-tight">
              Split Smarter.
              <span className="block text-sky-400">Settle Together.</span>
            </h1>

            <p className="mt-4 text-slate-400 leading-relaxed">
              Create your Split Bro account and keep track of shared expenses, group balances
              and settlements in one place.
            </p>

            <div className="mt-8 space-y-4">
              {[
                {
                  icon: 'fa-solid fa-user',
                  title: 'Your own User ID',
                  desc: 'Use your unique ID or email to login.',
                },
                {
                  icon: 'fa-solid fa-users',
                  title: 'Manage group expenses',
                  desc: 'Keep everyone connected to the same group.',
                },
                {
                  icon: 'fa-solid fa-chart-simple',
                  title: 'Know your balance',
                  desc: 'See what you need to pay or receive.',
                },
              ].map((item) => (
                <div key={item.title} className="glass-card rounded-2xl p-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-sky-400/15 text-sky-400 flex items-center justify-center shrink-0">
                    <i className={item.icon} />
                  </div>
                  <div>
                    <strong className="block text-sm text-slate-100">{item.title}</strong>
                    <p className="text-xs text-slate-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Signup Form Card */}
          <div className="glass-card rounded-3xl p-7 sm:p-9 border border-white/10 shadow-2xl">
            <div className="text-center mb-6">
              <div className="h-12 w-12 mx-auto rounded-2xl bg-sky-400/15 text-sky-400 flex items-center justify-center text-xl mb-3">
                <i className="fa-solid fa-user-plus" />
              </div>
              <h2 className="text-2xl font-bold">Create Account</h2>
              <p className="text-xs text-slate-400 mt-1">
                Join Split Bro and start managing expenses.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="signupName" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <i className="fa-solid fa-user absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                  <input
                    id="signupName"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    required
                    className="w-full rounded-xl bg-slate-900/80 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
                {fieldErrors.name && (
                  <span className="text-xs text-rose-400 mt-1 block">{fieldErrors.name}</span>
                )}
              </div>

              <div>
                <label htmlFor="signupEmail" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <i className="fa-solid fa-envelope absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                  <input
                    id="signupEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="w-full rounded-xl bg-slate-900/80 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
                {fieldErrors.email && (
                  <span className="text-xs text-rose-400 mt-1 block">{fieldErrors.email}</span>
                )}
              </div>

              <div>
                <label htmlFor="signupUserId" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Create User ID
                </label>
                <div className="relative">
                  <i className="fa-solid fa-id-card absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                  <input
                    id="signupUserId"
                    type="text"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="Example: MAYUR01"
                    required
                    className="w-full rounded-xl bg-slate-900/80 border border-white/10 pl-10 pr-4 py-2.5 text-sm uppercase text-slate-100 placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
                {fieldErrors.userId && (
                  <span className="text-xs text-rose-400 mt-1 block">{fieldErrors.userId}</span>
                )}
              </div>

              <div>
                <label htmlFor="signupPassword" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <i className="fa-solid fa-lock absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                  <input
                    id="signupPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    required
                    className="w-full rounded-xl bg-slate-900/80 border border-white/10 pl-10 pr-11 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1"
                  >
                    <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`} />
                  </button>
                </div>

                {/* Live Password Checks */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    { ok: passwordChecks.length, label: '6+ chars' },
                    { ok: passwordChecks.uppercase, label: 'Uppercase' },
                    { ok: passwordChecks.lowercase, label: 'Lowercase' },
                    { ok: passwordChecks.number, label: 'Number' },
                    { ok: passwordChecks.symbol, label: 'Symbol / _' },
                  ].map((rule) => (
                    <span
                      key={rule.label}
                      className={`text-[10px] px-2 py-0.5 rounded-full border ${
                        rule.ok
                          ? 'bg-emerald-400/15 border-emerald-400/30 text-emerald-300'
                          : 'bg-white/5 border-white/10 text-slate-400'
                      }`}
                    >
                      {rule.label}
                    </span>
                  ))}
                </div>
                {fieldErrors.password && (
                  <span className="text-xs text-rose-400 mt-1 block">{fieldErrors.password}</span>
                )}
              </div>

              <AlertBanner type="error" message={apiError} onDismiss={() => setApiError('')} />
              <AlertBanner type="success" message={success} />

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-[#07111f] font-semibold py-3 text-sm flex items-center justify-center gap-2 transition"
              >
                {submitting ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" /> Creating Account...
                  </>
                ) : (
                  <>
                    Create Account <i className="fa-solid fa-arrow-right" />
                  </>
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs text-slate-500">
              <div className="flex-1 h-px bg-white/10" />
              <span>Already have an account?</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <Link
              to="/login"
              className="w-full rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 py-3 text-sm font-medium text-slate-200 flex items-center justify-center gap-2 transition"
            >
              Login to Split Bro <i className="fa-solid fa-arrow-right text-xs" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
