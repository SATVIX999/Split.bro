import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { useGroups } from '../context/GroupContext';
import { formatINR, formatShortDate } from '../utils/formatters';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';

export default function History() {
  const { groups } = useGroups();
  const [filterGroupId, setFilterGroupId] = useState('');
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSettlements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const url = filterGroupId
        ? `/api/settlements?groupId=${encodeURIComponent(filterGroupId)}`
        : '/api/settlements';
      const { data } = await api.get(url);
      setSettlements(data?.settlements || []);
    } catch (err) {
      setError(err.message || 'Could not load settlement history.');
    } finally {
      setLoading(false);
    }
  }, [filterGroupId]);

  useEffect(() => {
    fetchSettlements();
  }, [fetchSettlements]);

  const groupNameMap = {};
  groups.forEach((g) => {
    groupNameMap[g.groupId] = g.groupName;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
            PAYMENT LOGS
          </span>
          <h1 className="text-3xl font-extrabold mt-1">Settlement History</h1>
          <p className="text-sm text-slate-400 mt-1">
            All recorded settlement payments across your groups.
          </p>
        </div>

        <select
          value={filterGroupId}
          onChange={(e) => setFilterGroupId(e.target.value)}
          className="rounded-xl bg-slate-900 border border-white/15 px-4 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
        >
          <option value="">All Groups</option>
          {groups.map((g) => (
            <option key={g.groupId} value={g.groupId}>
              {g.groupName}
            </option>
          ))}
        </select>
      </div>

      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingSpinner message="Loading settlement records..." />
      ) : settlements.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center text-slate-400">
          <i className="fa-solid fa-clock-rotate-left text-4xl opacity-40 mb-3 block" />
          <h2 className="text-lg font-semibold text-slate-200">No settlement history yet</h2>
          <p className="text-sm mt-1">Payments you confirm on the Settlement page will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {settlements.map((s) => (
            <div
              key={s.settlementId || s._id}
              className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="h-11 w-11 rounded-xl bg-emerald-400/15 text-emerald-400 flex items-center justify-center text-lg shrink-0">
                  <i className="fa-solid fa-money-bill-transfer" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-sky-400">
                    {groupNameMap[s.groupId] || s.groupId}
                  </span>
                  <h3 className="text-base font-semibold text-slate-100 mt-0.5">
                    {s.fromName || s.from} paid{' '}
                    <span className="text-emerald-400">{formatINR(s.amount)}</span> to{' '}
                    {s.toName || s.to}
                  </h3>
                  <div className="flex flex-wrap gap-4 mt-1.5 text-xs text-slate-400">
                    <span>
                      <i className="fa-solid fa-wallet mr-1 text-slate-500" />
                      {s.paymentMethod || 'UPI'}
                    </span>
                    {s.notes && (
                      <span>
                        <i className="fa-solid fa-note-sticky mr-1 text-slate-500" />
                        {s.notes}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-400/15 text-emerald-300">
                  Settled
                </span>
                <p className="text-xs text-slate-400 mt-1.5">
                  {formatShortDate(s.settledAt || s.createdAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
