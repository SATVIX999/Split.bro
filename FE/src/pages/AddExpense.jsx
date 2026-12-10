import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useGroups } from '../context/GroupContext';
import { formatINR, getMemberId, getMemberName, isGuestMember } from '../utils/formatters';
import AlertBanner from '../components/AlertBanner';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORIES = ['Food', 'Transport', 'Hotel', 'Shopping', 'Activities', 'Other'];

export default function AddExpense() {
  const { user } = useAuth();
  const { groups, selectedGroupId, selectGroup, loading: groupsLoading } = useGroups();
  const navigate = useNavigate();

  const [groupId, setGroupId] = useState(selectedGroupId || '');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [payerId, setPayerId] = useState('');
  const [splitType, setSplitType] = useState('equal');
  const [participants, setParticipants] = useState([]);
  const [customValues, setCustomValues] = useState({});
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (selectedGroupId && !groupId) {
      setGroupId(selectedGroupId);
    }
  }, [selectedGroupId, groupId]);

  const activeGroup = useMemo(
    () => groups.find((g) => String(g.groupId) === String(groupId)) || null,
    [groups, groupId]
  );

  // Sync payer & participants whenever activeGroup changes
  useEffect(() => {
    if (!activeGroup) return;
    const members = activeGroup.members || [];
    const memberIds = members.map((m) => getMemberId(m));
    setParticipants(memberIds);

    const me = members.find(
      (m) =>
        !isGuestMember(m) &&
        String(getMemberId(m)).toUpperCase() === String(user?.userId || '').toUpperCase()
    );
    setPayerId(me ? getMemberId(me) : memberIds[0] || '');

    const initialShares = {};
    memberIds.forEach((id) => {
      initialShares[id] = '';
    });
    setCustomValues(initialShares);
  }, [activeGroup, user]);

  const toggleParticipant = (id) => {
    setParticipants((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (!activeGroup) return;
    const allIds = (activeGroup.members || []).map((m) => getMemberId(m));
    if (participants.length === allIds.length) {
      setParticipants([]);
    } else {
      setParticipants(allIds);
    }
  };

  const numericAmount = parseFloat(amount) || 0;
  const equalPerPerson =
    participants.length > 0 ? numericAmount / participants.length : 0;

  const totalPercentage = participants.reduce(
    (sum, id) => sum + (parseFloat(customValues[id]) || 0),
    0
  );

  const totalCustomAmount = participants.reduce(
    (sum, id) => sum + (parseFloat(customValues[id]) || 0),
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!activeGroup) {
      setError('Please create or choose a group first.');
      return;
    }
    if (!title.trim()) {
      setError('Expense title is required.');
      return;
    }
    if (numericAmount <= 0) {
      setError('Please enter an amount greater than ₹0.');
      return;
    }
    if (!payerId) {
      setError('Please select who paid.');
      return;
    }
    if (participants.length === 0) {
      setError('Select at least one participant.');
      return;
    }

    const shares = {};
    if (splitType === 'equal') {
      const share = Number((numericAmount / participants.length).toFixed(2));
      participants.forEach((id) => {
        shares[id] = share;
      });
    } else if (splitType === 'percentage') {
      if (Math.round(totalPercentage) !== 100) {
        setError(`Percentages must add up to 100% (currently ${totalPercentage.toFixed(1)}%).`);
        return;
      }
      participants.forEach((id) => {
        const pct = parseFloat(customValues[id]) || 0;
        shares[id] = Number(((numericAmount * pct) / 100).toFixed(2));
      });
    } else if (splitType === 'custom') {
      if (Math.abs(totalCustomAmount - numericAmount) > 0.05) {
        setError(
          `Custom split amounts must sum to ${formatINR(numericAmount)} (currently ${formatINR(
            totalCustomAmount
          )}).`
        );
        return;
      }
      participants.forEach((id) => {
        shares[id] = Number((parseFloat(customValues[id]) || 0).toFixed(2));
      });
    }

    const payerObj = (activeGroup.members || []).find((m) => getMemberId(m) === payerId);

    setSubmitting(true);
    try {
      await api.post('/api/expenses', {
        groupId: activeGroup.groupId,
        title: title.trim(),
        amount: Number(numericAmount.toFixed(2)),
        category,
        payerId,
        payerName: getMemberName(payerObj),
        payerType: isGuestMember(payerObj) ? 'guest' : 'registered',
        splitType,
        participants,
        shares,
        notes: notes.trim(),
        date,
      });

      selectGroup(activeGroup.groupId);
      setSuccess('Expense recorded successfully! Redirecting to dashboard...');
      setTimeout(() => navigate('/dashboard'), 600);
    } catch (err) {
      setError(err.message || 'Server error while saving expense.');
    } finally {
      setSubmitting(false);
    }
  };

  if (groupsLoading) {
    return <LoadingSpinner message="Loading groups..." />;
  }

  if (groups.length === 0) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-xl mx-auto">
        <i className="fa-solid fa-users text-4xl text-slate-600 mb-3 block" />
        <h2 className="text-xl font-bold">No Groups Found</h2>
        <p className="text-sm text-slate-400 mt-1 mb-5">
          Create or join a group before recording shared expenses.
        </p>
        <Link
          to="/groups"
          className="inline-flex items-center gap-2 rounded-xl bg-sky-400 text-[#07111f] font-semibold text-sm px-5 py-2.5"
        >
          Go to Groups
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
          RECORD EXPENSE
        </span>
        <h1 className="text-3xl font-extrabold mt-1">Add Shared Expense</h1>
        <p className="text-sm text-slate-400 mt-1">
          Choose a group, enter bill details, and split equally, by percentage, or custom amounts.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-white/10"
      >
        <AlertBanner type="error" message={error} onDismiss={() => setError('')} />
        <AlertBanner type="success" message={success} />

        {/* Group & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="expenseGroup" className="block text-xs font-medium text-slate-300 mb-1.5">
              Group
            </label>
            <select
              id="expenseGroup"
              value={groupId}
              onChange={(e) => {
                setGroupId(e.target.value);
                selectGroup(e.target.value);
              }}
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              {groups.map((g) => (
                <option key={g.groupId} value={g.groupId}>
                  {g.groupName} ({g.groupCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="expenseDate" className="block text-xs font-medium text-slate-300 mb-1.5">
              Date
            </label>
            <input
              id="expenseDate"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Title & Amount */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="expenseTitle" className="block text-xs font-medium text-slate-300 mb-1.5">
              Expense Title
            </label>
            <input
              id="expenseTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Dinner at Beach Shack"
              required
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="expenseAmount" className="block text-xs font-medium text-slate-300 mb-1.5">
              Amount (₹)
            </label>
            <input
              id="expenseAmount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Category & Paid By */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="expenseCategory" className="block text-xs font-medium text-slate-300 mb-1.5">
              Category
            </label>
            <select
              id="expenseCategory"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="expensePayer" className="block text-xs font-medium text-slate-300 mb-1.5">
              Paid By
            </label>
            <select
              id="expensePayer"
              value={payerId}
              onChange={(e) => setPayerId(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              {(activeGroup?.members || []).map((m) => {
                const id = getMemberId(m);
                const label = isGuestMember(m) ? `${getMemberName(m)} (Guest)` : getMemberName(m);
                return (
                  <option key={id} value={id}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Split Type Tabs */}
        <div>
          <span className="block text-xs font-medium text-slate-300 mb-2">Split Method</span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'equal', label: 'Equal (=)' },
              { id: 'percentage', label: 'Percentage (%)' },
              { id: 'custom', label: 'Custom (₹)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSplitType(tab.id)}
                className={`rounded-xl py-2.5 text-xs font-semibold border transition ${
                  splitType === tab.id
                    ? 'bg-sky-400/15 border-sky-400 text-sky-300'
                    : 'bg-slate-900/70 border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Participants List */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-300">
              Split Between ({participants.length} selected)
            </span>
            <button
              type="button"
              onClick={toggleSelectAll}
              className="text-xs text-sky-400 hover:underline"
            >
              {participants.length === (activeGroup?.members?.length || 0)
                ? 'Unselect All'
                : 'Select All'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(activeGroup?.members || []).map((m) => {
              const id = getMemberId(m);
              const name = getMemberName(m);
              const checked = participants.includes(id);

              return (
                <label
                  key={id}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 cursor-pointer transition ${
                    checked
                      ? 'bg-sky-400/10 border-sky-400/40'
                      : 'bg-slate-900/60 border-white/5 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleParticipant(id)}
                      className="accent-sky-400 h-4 w-4"
                    />
                    <span className="text-sm text-slate-100 truncate">{name}</span>
                  </div>

                  {checked && splitType === 'equal' && (
                    <span className="text-xs font-semibold text-sky-300">
                      {formatINR(equalPerPerson)}
                    </span>
                  )}

                  {checked && splitType !== 'equal' && (
                    <input
                      type="number"
                      min="0"
                      step={splitType === 'percentage' ? '1' : '0.01'}
                      value={customValues[id] ?? ''}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        setCustomValues((prev) => ({ ...prev, [id]: e.target.value }))
                      }
                      placeholder={splitType === 'percentage' ? '0%' : '₹0.00'}
                      className="w-24 rounded-lg bg-slate-950 border border-white/15 px-2.5 py-1 text-right text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                    />
                  )}
                </label>
              );
            })}
          </div>

          {/* Live Split Summary */}
          <div className="mt-3 rounded-xl bg-slate-900/90 border border-white/10 px-4 py-3 flex items-center justify-between text-sm">
            {splitType === 'equal' && (
              <>
                <span className="text-slate-400">Each person pays</span>
                <strong className="text-sky-400">{formatINR(equalPerPerson)}</strong>
              </>
            )}
            {splitType === 'percentage' && (
              <>
                <span className="text-slate-400">Total percentage assigned</span>
                <strong
                  className={
                    Math.round(totalPercentage) === 100 ? 'text-emerald-400' : 'text-amber-400'
                  }
                >
                  {totalPercentage.toFixed(1)}% / 100%
                </strong>
              </>
            )}
            {splitType === 'custom' && (
              <>
                <span className="text-slate-400">Assigned so far</span>
                <strong
                  className={
                    Math.abs(totalCustomAmount - numericAmount) <= 0.05
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }
                >
                  {formatINR(totalCustomAmount)} / {formatINR(numericAmount)}
                </strong>
              </>
            )}
          </div>
        </div>

        {/* Notes */}
        <div>
          <label htmlFor="expenseNotes" className="block text-xs font-medium text-slate-300 mb-1.5">
            Notes (Optional)
          </label>
          <input
            id="expenseNotes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any short details..."
            className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-[#07111f] font-semibold py-3.5 text-sm flex items-center justify-center gap-2 transition"
        >
          {submitting ? (
            <>
              <i className="fa-solid fa-spinner fa-spin" /> Saving Expense...
            </>
          ) : (
            <>
              <i className="fa-solid fa-check" /> Save Expense
            </>
          )}
        </button>
      </form>
    </div>
  );
}
