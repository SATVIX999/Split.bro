import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useGroups } from '../context/GroupContext';
import { formatINR, getMemberId, getMemberName } from '../utils/formatters';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import Modal from '../components/Modal';

export default function Settlement() {
  const { groups, selectedGroupId, selectGroup, loading: groupsLoading } = useGroups();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal state for recording a payment
  const [payModal, setPayModal] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [notes, setNotes] = useState('');
  const [recording, setRecording] = useState(false);

  const loadBalances = useCallback(async () => {
    if (!selectedGroupId) {
      setData(null);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.get(
        `/api/settlements/balances/${encodeURIComponent(selectedGroupId)}`
      );
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Could not calculate settlement balances.');
    } finally {
      setLoading(false);
    }
  }, [selectedGroupId]);

  useEffect(() => {
    loadBalances();
  }, [loadBalances]);

  const openPayModal = (suggestion) => {
    setPayModal(suggestion);
    setPayAmount(String(suggestion.amount));
    setPaymentMethod('UPI');
    setNotes('');
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!payModal) return;

    setRecording(true);
    setError('');
    setSuccess('');
    try {
      await api.post('/api/settlements', {
        groupId: selectedGroupId,
        from: payModal.from,
        to: payModal.to,
        amount: parseFloat(payAmount),
        paymentMethod,
        notes: notes.trim(),
      });
      setSuccess(
        `Recorded ${formatINR(payAmount)} payment from ${payModal.fromName} to ${payModal.toName}!`
      );
      setPayModal(null);
      await loadBalances();
    } catch (err) {
      setError(err.message || 'Could not record settlement.');
    } finally {
      setRecording(false);
    }
  };

  if (groupsLoading) {
    return <LoadingSpinner message="Loading groups..." />;
  }

  if (groups.length === 0) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-xl mx-auto">
        <h2 className="text-xl font-bold">No Active Group</h2>
        <p className="text-sm text-slate-400 mt-1 mb-5">
          Create or join a group to calculate simplified settlements.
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

  const members = data?.members || [];
  const balances = data?.balances || {};
  const suggestions = data?.suggestions || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
            DEBT SIMPLIFICATION
          </span>
          <h1 className="text-3xl font-extrabold mt-1">Smart Settlement</h1>
          <p className="text-sm text-slate-400 mt-1">
            Greedy algorithm calculates the minimum transactions needed to settle all balances.
          </p>
        </div>

        <select
          value={selectedGroupId}
          onChange={(e) => selectGroup(e.target.value)}
          className="rounded-xl bg-slate-900 border border-white/15 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
        >
          {groups.map((g) => (
            <option key={g.groupId} value={g.groupId}>
              {g.groupName}
            </option>
          ))}
        </select>
      </div>

      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner type="success" message={success} onDismiss={() => setSuccess('')} />

      {loading ? (
        <LoadingSpinner message="Running debt simplification..." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              icon="fa-solid fa-coins"
              label="Total Outstanding"
              value={formatINR(data?.totalOutstanding || 0)}
              subtitle="Remaining unsettled balance across group"
              accent="amber"
            />
            <StatCard
              icon="fa-solid fa-bolt"
              label="Minimum Transactions"
              value={String(data?.transactionCount ?? 0)}
              subtitle="Optimized payments required"
              accent="green"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Suggested Settlement Plan */}
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <i className="fa-solid fa-wand-magic-sparkles text-sky-400" />
                  Recommended Payments
                </h2>
                <Link to="/history" className="text-xs text-sky-400 hover:underline">
                  View History &rarr;
                </Link>
              </div>

              {suggestions.length === 0 ? (
                <div className="text-center py-10 text-emerald-400">
                  <i className="fa-solid fa-circle-check text-4xl mb-3 block" />
                  <p className="font-semibold">Everyone is all settled up!</p>
                  <p className="text-xs text-slate-400 mt-1">
                    No pending payments in this group.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {suggestions.map((s, idx) => (
                    <div
                      key={`${s.from}-${s.to}-${idx}`}
                      className="rounded-xl bg-slate-900/80 border border-white/10 p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-sm font-semibold flex-wrap">
                          <span className="text-rose-300">{s.fromName}</span>
                          <i className="fa-solid fa-arrow-right text-slate-500 text-xs" />
                          <span className="text-emerald-300">{s.toName}</span>
                        </div>
                        <span className="text-xs text-slate-400 block mt-0.5">
                          Amount due: <strong className="text-slate-100">{formatINR(s.amount)}</strong>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openPayModal(s)}
                        className="shrink-0 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs px-4 py-2 transition"
                      >
                        Mark Paid
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Individual Net Balances */}
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <i className="fa-solid fa-scale-balanced text-violet-400" />
                Member Net Balances
              </h2>

              <div className="space-y-2.5">
                {members.map((m) => {
                  const id = getMemberId(m);
                  const name = getMemberName(m);
                  const val = Number(balances[id] ?? 0);

                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between rounded-xl bg-slate-900/70 border border-white/5 px-4 py-3"
                    >
                      <div>
                        <strong className="block text-sm text-slate-100">{name}</strong>
                        <span className="text-xs text-slate-400">
                          {val > 0.01
                            ? 'Gets back'
                            : val < -0.01
                            ? 'Needs to pay'
                            : 'Settled'}
                        </span>
                      </div>
                      <strong
                        className={`text-sm font-bold ${
                          val > 0.01
                            ? 'text-emerald-400'
                            : val < -0.01
                            ? 'text-rose-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {val > 0.01
                          ? `+${formatINR(val)}`
                          : val < -0.01
                          ? `-${formatINR(Math.abs(val))}`
                          : '₹0.00'}
                      </strong>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Record Payment Modal */}
      <Modal
        isOpen={Boolean(payModal)}
        title="Record Settlement Payment"
        icon="fa-solid fa-money-bill-transfer"
        onClose={() => setPayModal(null)}
      >
        {payModal && (
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div className="rounded-xl bg-slate-900/90 border border-white/10 p-3 text-sm text-center">
              <strong className="text-rose-300">{payModal.fromName}</strong> paying{' '}
              <strong className="text-emerald-300">{payModal.toName}</strong>
            </div>

            <div>
              <label htmlFor="payAmt" className="block text-xs font-medium text-slate-300 mb-1.5">
                Amount (₹)
              </label>
              <input
                id="payAmt"
                type="number"
                min="0.01"
                step="0.01"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                required
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="payMethod" className="block text-xs font-medium text-slate-300 mb-1.5">
                Payment Method
              </label>
              <select
                id="payMethod"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Card</option>
              </select>
            </div>

            <div>
              <label htmlFor="payNotes" className="block text-xs font-medium text-slate-300 mb-1.5">
                Notes (Optional)
              </label>
              <input
                id="payNotes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., GPay transaction ref"
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPayModal(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={recording}
                className="rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-semibold text-sm px-5 py-2"
              >
                {recording ? 'Recording...' : 'Confirm Payment'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
