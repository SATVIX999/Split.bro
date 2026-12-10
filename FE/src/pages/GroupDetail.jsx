import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useGroups } from '../context/GroupContext';
import { formatINR, getMemberId, getMemberName, isGuestMember } from '../utils/formatters';
import ExpenseCard from '../components/ExpenseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';

export default function GroupDetail() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const { selectGroup, addGuestMember } = useGroups();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Guest member form state
  const [guestName, setGuestName] = useState('');
  const [addingGuest, setAddingGuest] = useState(false);

  // Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const loadGroupDetails = useCallback(async () => {
    if (!groupId) return;
    setLoading(true);
    setError('');
    try {
      const [grpRes, expRes] = await Promise.all([
        api.get(`/api/groups/${encodeURIComponent(groupId)}`),
        api.get(
          `/api/expenses?groupId=${encodeURIComponent(groupId)}&search=${encodeURIComponent(
            searchTerm.trim()
          )}&category=${encodeURIComponent(categoryFilter)}`
        ),
      ]);
      setGroup(grpRes.data);
      setExpenses(expRes.data?.expenses || []);
      selectGroup(groupId);
    } catch (err) {
      setError(err.message || 'Failed to load group details.');
    } finally {
      setLoading(false);
    }
  }, [groupId, searchTerm, categoryFilter, selectGroup]);

  useEffect(() => {
    loadGroupDetails();
  }, [loadGroupDetails]);

  const handleAddGuest = async (e) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setAddingGuest(true);
    setError('');
    setFeedback('');
    try {
      await addGuestMember(groupId, guestName.trim());
      setFeedback(`Guest "${guestName.trim()}" added to group.`);
      setGuestName('');
      await loadGroupDetails();
    } catch (err) {
      setError(err.message || 'Could not add guest member.');
    } finally {
      setAddingGuest(false);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.delete(`/api/expenses/${expenseId}`);
      await loadGroupDetails();
    } catch (err) {
      setError(err.message || 'Failed to delete expense.');
    }
  };

  if (loading && !group) {
    return <LoadingSpinner message="Loading group details..." />;
  }

  if (error && !group) {
    return (
      <div className="space-y-4">
        <AlertBanner type="error" message={error} />
        <Link to="/groups" className="text-sm text-sky-400 hover:underline">
          &larr; Back to Groups
        </Link>
      </div>
    );
  }

  const currentUserId = String(user?.userId || '').toUpperCase();
  const isCreator = String(group?.createdBy || '').toUpperCase() === currentUserId;
  const totalSpent = expenses.reduce((sum, x) => sum + (Number(x.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link to="/groups" className="hover:text-sky-400 transition">
          Groups
        </Link>
        <span>/</span>
        <span className="text-slate-200">{group?.groupName || groupId}</span>
      </div>

      {/* Group Header Card */}
      <section className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-sky-400/15 text-sky-400">
              {group?.category || 'Trip'}
            </span>
            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-white/5 text-slate-300 border border-white/10">
              Code: {group?.groupCode}
            </span>
          </div>
          <h1 className="text-3xl font-extrabold mt-3">{group?.groupName}</h1>
          {group?.description && (
            <p className="text-sm text-slate-400 mt-1">{group.description}</p>
          )}
          <p className="text-xs text-slate-500 mt-2">
            Total Spent: <strong className="text-slate-200">{formatINR(totalSpent)}</strong> &bull;{' '}
            {group?.members?.length || 0} Members
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/add-expense"
            className="inline-flex items-center gap-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#07111f] font-semibold text-sm px-4 py-2.5 transition"
          >
            <i className="fa-solid fa-plus" /> Add Expense
          </Link>
          <Link
            to="/settlement"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/30 text-emerald-300 font-semibold text-sm px-4 py-2.5 transition"
          >
            <i className="fa-solid fa-scale-balanced" /> View Settlement
          </Link>
          <Link
            to="/insights"
            className="inline-flex items-center gap-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-sm px-4 py-2.5 transition"
          >
            <i className="fa-solid fa-chart-pie text-violet-400" /> Insights
          </Link>
        </div>
      </section>

      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner type="success" message={feedback} onDismiss={() => setFeedback('')} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expenses Column */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Group Expenses ({expenses.length})</h2>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search title..."
                className="rounded-xl bg-slate-900 border border-white/10 px-3 py-1.5 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-xl bg-slate-900 border border-white/10 px-3 py-1.5 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
              >
                <option value="">All Categories</option>
                {['Food', 'Transport', 'Hotel', 'Shopping', 'Activities', 'Other'].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {expenses.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              No matching expenses found for this group.
            </p>
          ) : (
            <div className="space-y-3">
              {expenses.map((exp) => {
                const canDelete =
                  isCreator || String(exp.payerId || '').toUpperCase() === currentUserId;
                return (
                  <ExpenseCard
                    key={exp.expenseId}
                    expense={exp}
                    canDelete={canDelete}
                    onDelete={handleDeleteExpense}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Members & Add Guest Panel */}
        <div className="glass-card rounded-2xl p-6 space-y-5 h-fit">
          <h2 className="text-lg font-bold">Members</h2>

          <div className="space-y-2.5">
            {(group?.members || []).map((member) => {
              const id = getMemberId(member);
              const name = getMemberName(member);
              return (
                <div
                  key={id}
                  className="flex items-center justify-between rounded-xl bg-slate-900/70 border border-white/5 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-sky-400/20 text-sky-400 font-bold text-xs flex items-center justify-center shrink-0">
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <strong className="block text-sm text-slate-100 truncate">{name}</strong>
                      <span className="block text-[11px] text-slate-400">
                        {isGuestMember(member) ? 'Guest' : id}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleAddGuest} className="pt-4 border-t border-white/10 space-y-3">
            <label htmlFor="guestMemberName" className="block text-xs font-semibold text-slate-300">
              Add Guest Member
            </label>
            <div className="flex gap-2">
              <input
                id="guestMemberName"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Guest name..."
                required
                className="flex-1 rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={addingGuest}
                className="rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-[#07111f] font-semibold text-xs px-3.5 py-2 transition"
              >
                {addingGuest ? '...' : 'Add'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
