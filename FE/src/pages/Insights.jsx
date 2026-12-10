import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useGroups } from '../context/GroupContext';
import { formatINR } from '../utils/formatters';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';

export default function Insights() {
  const { groups, selectedGroupId, selectGroup, loading: groupsLoading } = useGroups();

  const [groupInsights, setGroupInsights] = useState(null);
  const [userInsights, setUserInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadInsights = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const requests = [api.get('/api/insights/user')];
      if (selectedGroupId) {
        requests.push(api.get(`/api/insights/group/${encodeURIComponent(selectedGroupId)}`));
      }

      const [userRes, grpRes] = await Promise.all(requests);
      setUserInsights(userRes.data);
      setGroupInsights(grpRes ? grpRes.data : null);
    } catch (err) {
      setError(err.message || 'Could not load spending insights.');
    } finally {
      setLoading(false);
    }
  }, [selectedGroupId]);

  useEffect(() => {
    loadInsights();
  }, [loadInsights]);

  if (groupsLoading) {
    return <LoadingSpinner message="Loading insights..." />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
            ANALYTICS &amp; BREAKDOWN
          </span>
          <h1 className="text-3xl font-extrabold mt-1">Spending Insights</h1>
          <p className="text-sm text-slate-400 mt-1">
            Understand group spending distribution and your overall financial metrics.
          </p>
        </div>

        {groups.length > 0 && (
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
        )}
      </div>

      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingSpinner message="Aggregating expenses..." />
      ) : (
        <>
          {/* User Overall Metrics */}
          {userInsights && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Your Overall Summary ({userInsights.totalGroups} Groups)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                  icon="fa-solid fa-wallet"
                  label="Total Paid Upfront"
                  value={formatINR(userInsights.totalPaidUpfront)}
                  subtitle="Across all your groups"
                  accent="blue"
                />
                <StatCard
                  icon="fa-solid fa-chart-pie"
                  label="Your Total Share"
                  value={formatINR(userInsights.totalShareOwed)}
                  subtitle="Your portion of shared expenses"
                  accent="purple"
                />
                <StatCard
                  icon="fa-solid fa-scale-balanced"
                  label="Overall Net Balance"
                  value={
                    userInsights.netBalance >= 0
                      ? `+${formatINR(userInsights.netBalance)}`
                      : `-${formatINR(Math.abs(userInsights.netBalance))}`
                  }
                  valueClassName={
                    userInsights.netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }
                  subtitle={userInsights.netBalance >= 0 ? 'Net owed to you' : 'Net you owe'}
                  accent="green"
                />
              </div>
            </section>
          )}

          {/* Group Insights */}
          {!selectedGroupId || !groupInsights ? (
            <div className="glass-card rounded-3xl p-10 text-center text-slate-400">
              <p className="text-sm">Select or create a group to inspect category breakdowns.</p>
              <Link to="/groups" className="text-sky-400 text-sm underline mt-2 inline-block">
                Go to Groups
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Category Breakdown */}
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">
                    Category Breakdown &mdash; {groupInsights.groupName}
                  </h3>
                  <span className="text-xs text-slate-400">
                    {groupInsights.expenseCount} expenses
                  </span>
                </div>

                {(groupInsights.categoryBreakdown || []).length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 text-center">
                    No expenses logged in this group yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {groupInsights.categoryBreakdown.map((item) => (
                      <div key={item.category} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <strong className="text-slate-200">{item.category}</strong>
                          <span className="text-slate-400">
                            {formatINR(item.total)} ({item.percentage}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-slate-900 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-violet-500 transition-all"
                            style={{ width: `${Math.min(item.percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payer Breakdown */}
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">Who Paid in This Group</h3>
                  <strong className="text-sm text-sky-400">
                    {formatINR(groupInsights.totalExpenses)}
                  </strong>
                </div>

                {(groupInsights.payerBreakdown || []).length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 text-center">No payers recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {groupInsights.payerBreakdown.map((item) => (
                      <div
                        key={item.payer}
                        className="flex items-center justify-between rounded-xl bg-slate-900/70 border border-white/5 px-4 py-3"
                      >
                        <div>
                          <strong className="block text-sm text-slate-100">{item.payer}</strong>
                          <span className="text-xs text-slate-400">
                            {item.percentage}% of group spend
                          </span>
                        </div>
                        <strong className="text-sm text-emerald-400">
                          {formatINR(item.total)}
                        </strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
