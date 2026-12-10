import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const groupTarget = isAuthenticated ? '/groups' : '/login?redirect=/groups';

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="bg-glow bg-blue-600 -top-48 -left-40" />
      <div className="bg-glow bg-violet-600 top-64 -right-48" />
      <div className="bg-glow bg-cyan-600 -bottom-64 left-1/3" />

      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="home"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-400/10 px-3.5 py-1.5 text-xs font-medium text-sky-300 mb-6">
              <span className="h-2 w-2 rounded-full bg-sky-400 animate-pulse" />
              Smart expense settlement
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Split Smarter.
              <span className="block bg-gradient-to-r from-sky-400 to-violet-400 bg-clip-text text-transparent">
                Settle Faster.
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-400 max-w-xl leading-relaxed">
              Manage shared expenses effortlessly and find the simplest way to settle
              everyone&apos;s balance with fewer transactions.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={groupTarget}
                className="protected-group-link inline-flex items-center gap-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#07111f] font-semibold px-6 py-3.5 text-sm shadow-lg shadow-sky-500/20 transition"
              >
                Create Your Group
                <i className="fa-solid fa-arrow-right" />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-100 font-medium px-6 py-3.5 text-sm transition"
              >
                See How It Works
                <i className="fa-solid fa-arrow-down" />
              </a>
            </div>

            <div className="mt-10 flex items-center gap-4">
              <div className="flex -space-x-2">
                {['M', 'S', 'Sh'].map((init) => (
                  <span
                    key={init}
                    className="h-9 w-9 rounded-full bg-slate-800 border-2 border-[#07111f] text-xs font-bold text-sky-400 flex items-center justify-center"
                  >
                    {init}
                  </span>
                ))}
              </div>
              <div>
                <strong className="block text-sm text-slate-100">Built for groups</strong>
                <p className="text-xs text-slate-400">Simple, fair and efficient</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-sky-500/20 to-violet-500/20 blur-2xl -z-10" />
            <img
              src="/assets/hero-preview.png"
              alt="Split Bro group overview showing total expenses and recent settlements"
              className="w-full rounded-2xl border border-white/10 shadow-2xl"
            />
          </div>
        </section>

        {/* Stats Strip */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { value: '100%', label: 'Transparent' },
              { value: '50%', label: 'Fewer Transactions' },
              { value: '1', label: 'Simple Solution' },
              { value: '∞', label: 'Group Possibilities' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="glass-card rounded-2xl p-6 text-center"
              >
                <strong className="block text-3xl font-extrabold text-sky-400">
                  {stat.value}
                </strong>
                <span className="block text-xs sm:text-sm text-slate-400 mt-1">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              WHY SPLIT BRO
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold">
              Everything you need to{' '}
              <span className="text-sky-400">settle smarter.</span>
            </h2>
            <p className="mt-3 text-slate-400 text-sm sm:text-base">
              Keep group expenses organized and let Split Bro simplify the final settlement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <div className="h-12 w-12 rounded-xl bg-sky-400/15 text-sky-400 flex items-center justify-center text-xl mb-5">
                  <i className="fa-solid fa-receipt" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Track Expenses</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Record who paid, how much was spent and who should share the expense.
                </p>
              </div>
              <Link
                to={groupTarget}
                className="protected-group-link mt-6 inline-flex items-center gap-2 text-sm font-medium text-sky-400 hover:text-sky-300"
              >
                Start tracking <i className="fa-solid fa-arrow-right text-xs" />
              </Link>
            </div>

            <div className="glass-card rounded-2xl p-7 border-violet-400/30 flex flex-col justify-between">
              <div>
                <div className="h-12 w-12 rounded-xl bg-violet-400/15 text-violet-400 flex items-center justify-center text-xl mb-5">
                  <i className="fa-solid fa-bolt" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Optimize Settlements</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Reduce a complicated web of debts into the minimum number of payments.
                </p>
              </div>
              <a
                href="#how-it-works"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-violet-400 hover:text-violet-300"
              >
                See optimization <i className="fa-solid fa-arrow-right text-xs" />
              </a>
            </div>

            <div className="glass-card rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <div className="h-12 w-12 rounded-xl bg-emerald-400/15 text-emerald-400 flex items-center justify-center text-xl mb-5">
                  <i className="fa-solid fa-users" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Manage Groups</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Create groups for trips, roommates, events or any shared activity.
                </p>
              </div>
              <Link
                to={groupTarget}
                className="protected-group-link mt-6 inline-flex items-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300"
              >
                Create a group <i className="fa-solid fa-arrow-right text-xs" />
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              HOW IT WORKS
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold">
              From expenses to{' '}
              <span className="text-sky-400">easy settlement.</span>
            </h2>
            <p className="mt-3 text-slate-400 text-sm sm:text-base">
              Three simple steps are all it takes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                num: '01',
                icon: 'fa-solid fa-users',
                title: 'Create a Group',
                desc: 'Add the people sharing expenses with you.',
              },
              {
                num: '02',
                icon: 'fa-solid fa-money-bill-transfer',
                title: 'Add Expenses',
                desc: 'Enter expenses and select who participated.',
              },
              {
                num: '03',
                icon: 'fa-solid fa-wand-magic-sparkles',
                title: 'Get Your Plan',
                desc: 'See the simplest way to settle all balances.',
              },
            ].map((step) => (
              <div key={step.num} className="glass-card rounded-2xl p-7 relative">
                <span className="text-xs font-bold font-mono text-sky-400 bg-sky-400/10 px-2.5 py-1 rounded-md">
                  Step {step.num}
                </span>
                <div className="h-12 w-12 rounded-xl bg-white/5 text-sky-400 flex items-center justify-center text-xl mt-5 mb-4">
                  <i className={step.icon} />
                </div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-slate-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="glass-card rounded-3xl p-8 sm:p-12 text-center border border-sky-400/20">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              READY TO SETTLE?
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold">
              Turn complicated debts into{' '}
              <span className="text-sky-400">simple settlements.</span>
            </h2>
            <p className="mt-3 text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
              Create your first group and experience a smarter way to manage shared expenses.
            </p>
            <Link
              to={groupTarget}
              className="protected-group-link mt-7 inline-flex items-center gap-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#07111f] font-semibold px-7 py-3.5 text-sm shadow-lg shadow-sky-500/20 transition"
            >
              Create Your Group
              <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
