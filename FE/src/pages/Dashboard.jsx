import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useGroups } from '../context/GroupContext';
import { formatINR, getMemberId, getMemberName, isGuestMember } from '../utils/formatters';
import StatCard from '../components/StatCard';
import ExpenseCard from '../components/ExpenseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import Modal from '../components/Modal';

export default function Dashboard() {
  const { user } = useAuth();
  const { groups, selectedGroup, selectedGroupId, selectGroup, loading: groupsLoading } = useGroups();

  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState({});
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');

  // Diagnostics modal state
  const [diagOpen, setDiagOpen] = useState(false);
  const [diagLoading, setDiagLoading] = useState(false);
  const [diagData, setDiagData] = useState(null);
  const [diagError, setDiagError] = useState('');

  const fetchGroupDashboardData = useCallback(async () => {
    if (!selectedGroupId) {
      setExpenses([]);
      setBalances({});
      return;
    }

    setLoadingData(true);
    setError('');
    try {
      const [expRes, balRes] = await Promise.all([
        api.get(`/api/expenses?groupId=${encodeURIComponent(selectedGroupId)}`),
        api.get(`/api/settlements/balances/${encodeURIComponent(selectedGroupId)}`),
      ]);

      setExpenses(expRes.data?.expenses || []);
      setBalances(balRes.data?.balances || {});
    } catch (err) {
      setError(err.message || 'Could not load dashboard metrics.');
    } finally {
      setLoadingData(false);
    }
  }, [selectedGroupId]);

  useEffect(() => {
    fetchGroupDashboardData();
  }, [fetchGroupDashboardData]);

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.delete(`/api/expenses/${expenseId}`);
      await fetchGroupDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to delete expense.');
    }
  };

  const handleExportCsv = async () => {
    if (!selectedGroupId) return;
    try {
      const response = await api.get(
        `/api/expenses/export/csv?groupId=${encodeURIComponent(selectedGroupId)}`,
        { responseType: 'blob' }
      );
      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', `splitbro-${selectedGroupId}-expenses.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setError(err.message || 'Failed to export CSV.');
    }
  };

  const openHealthDiagnostics = async () => {
    setDiagOpen(true);
    setDiagLoading(true);
    setDiagError('');
    try {
      const { data } = await api.get('/api/health');
      setDiagData(data);
    } catch (err) {
      setDiagError(err.message || 'Failed to fetch API health.');
    } finally {
      setDiagLoading(false);
    }
  };

  const totalSpent = expenses.reduce((sum, x) => sum + (Number(x.amount) || 0), 0);
  const currentUserId = String(user?.userId || '').toUpperCase();
  const paidByMe = expenses
    .filter((x) => String(x.payerId || '').toUpperCase() === currentUserId)
    .reduce((sum, x) => sum + (Number(x.amount) || 0), 0);

  const myBalance = Number(balances[user?.userId] ?? balances[currentUserId] ?? 0);

  let balanceLabel = '₹0.00';
  let balanceColor = 'text-slate-50';
  let balanceSubtitle = 'All settled up';
  if (myBalance > 0.01) {
    balanceLabel = `+${formatINR(myBalance)}`;
    balanceColor = 'text-emerald-400';
    balanceSubtitle = 'You are owed';
  } else if (myBalance < -0.01) {
    balanceLabel = `-${formatINR(Math.abs(myBalance))}`;
    balanceColor = 'text-rose-400';
    balanceSubtitle = 'You owe money';
  }

  const isGroupCreator =
    selectedGroup &&
    String(selectedGroup.createdBy || '').toUpperCase() === currentUserId;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-white/10">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
            SPLIT BRO DASHBOARD
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            Welcome back, <span className="text-sky-400">{user?.name || 'User'}</span> 👋
          </h1>
          <p className="text-sm text-slate-400 mt-2 max-w-xl">
            Manage shared expenses, track your groups and settle payments without the awkward calculations.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/add-expense"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#07111f] font-semibold text-sm px-5 py-2.5 transition"
            >
              <i className="fa-solid fa-plus" /> Add Expense
            </Link>
            <Link
              to="/groups"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-100 font-medium text-sm px-5 py-2.5 transition"
            >
              <i className="fa-solid fa-users" /> View Groups
            </Link>
            <Link
              to="/settlement"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 hover:bg-emerald-400/20 text-emerald-300 font-medium text-sm px-5 py-2.5 transition"
            >
              <i className="fa-solid fa-arrow-right-arrow-left" /> Settle Debts
            </Link>
          </div>
        </div>

        {/* Active Group Selector Box */}
        <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-5 min-w-[260px]">
          <label
            htmlFor="dashboardGroupSelect"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
          >
            Active Group
          </label>
          {groups.length > 0 ? (
            <select
              id="dashboardGroupSelect"
              value={selectedGroupId}
              onChange={(e) => selectGroup(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-white/15 px-3.5 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              {groups.map((g) => (
                <option key={g.groupId} value={g.groupId}>
                  {g.groupName} ({g.groupCode})
                </option>
              ))}
            </select>
          ) : (
            <p className="text-xs text-slate-400">
              No groups yet.{' '}
              <Link to="/groups" className="text-sky-400 underline">
                Create or join one
              </Link>
            </p>
          )}
          {selectedGroup && (
            <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
              <span>{selectedGroup.members?.length || 0} members</span>
              <Link
                to={`/groups/${selectedGroup.groupId}`}
                className="text-sky-400 hover:underline"
              >
                Open Group <i className="fa-solid fa-arrow-right text-[10px]" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      {/* Overview Stats */}
      <section>
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              OVERVIEW
            </span>
            <h2 className="text-xl font-bold mt-0.5">Your money at a glance</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {selectedGroup && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="text-xs font-medium px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition"
              >
                <i className="fa-solid fa-file-csv text-emerald-400 mr-1.5" />
                Export CSV
              </button>
            )}
            <button
              type="button"
              onClick={openHealthDiagnostics}
              className="text-xs font-medium px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition"
            >
              <i className="fa-solid fa-heart-pulse text-sky-400 mr-1.5" />
              API Health
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            icon="fa-solid fa-indian-rupee-sign"
            label="Total Group Spending"
            value={formatINR(totalSpent)}
            subtitle={`${expenses.length} expense${expenses.length !== 1 ? 's' : ''} in ${
              selectedGroup?.groupName || 'active group'
            }`}
            accent="blue"
          />
          <StatCard
            icon="fa-solid fa-receipt"
            label="Your Payments"
            value={formatINR(paidByMe)}
            subtitle="Amount paid upfront by you"
            accent="purple"
          />
          <StatCard
            icon="fa-solid fa-scale-balanced"
            label="Your Net Balance"
            value={balanceLabel}
            valueClassName={balanceColor}
            subtitle={balanceSubtitle}
            accent="green"
          />
        </div>
      </section>

      {/* Main Content Grid: Recent Expenses + Group Members */}
      {groupsLoading || loadingData ? (
        <LoadingSpinner message="Loading group activity..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Expenses */}
          <div className="lg:col-span-2 glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <i className="fa-solid fa-clock-rotate-left text-sky-400" />
                Recent Expenses
              </h3>
              <Link
                to="/add-expense"
                className="text-xs font-semibold text-sky-400 hover:underline"
              >
                + New Expense
              </Link>
            </div>

            {expenses.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <i className="fa-solid fa-receipt text-3xl opacity-40 mb-3 block" />
                <p className="text-sm">No expenses recorded for this group yet.</p>
                <Link
                  to="/add-expense"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-400 text-[#07111f] font-semibold text-xs px-4 py-2"
                >
                  Add First Expense
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {expenses.slice(0, 8).map((exp) => {
                  const canDelete =
                    isGroupCreator ||
                    String(exp.payerId || '').toUpperCase() === currentUserId;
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

          {/* Group Members Panel */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <i className="fa-solid fa-users text-violet-400" />
                Group Members
              </h3>
              {selectedGroup && (
                <Link
                  to={`/groups/${selectedGroup.groupId}`}
                  className="text-xs text-sky-400 hover:underline"
                >
                  Manage
                </Link>
              )}
            </div>

            {!selectedGroup ? (
              <p className="text-sm text-slate-400">Select or create a group to see members.</p>
            ) : (
              <div className="space-y-2.5">
                {(selectedGroup.members || []).map((member) => {
                  const id = getMemberId(member);
                  const memberName = getMemberName(member);
                  const bal = Number(balances[id] ?? 0);
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between rounded-xl bg-slate-900/70 border border-white/5 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 shrink-0 rounded-full bg-violet-500/20 text-violet-300 font-bold text-sm flex items-center justify-center">
                          {memberName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <strong className="block text-sm text-slate-100 truncate">
                            {memberName}
                          </strong>
                          <span className="block text-[11px] text-slate-400">
                            {isGuestMember(member) ? 'Guest Member' : id}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          bal > 0.01
                            ? 'text-emerald-400'
                            : bal < -0.01
                            ? 'text-rose-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {bal > 0.01
                          ? `+${formatINR(bal)}`
                          : bal < -0.01
                          ? `-${formatINR(Math.abs(bal))}`
                          : '₹0.00'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* System Diagnostics Modal */}
      <Modal
        isOpen={diagOpen}
        title="Backend API & Runtime Diagnostics"
        icon="fa-solid fa-heart-pulse"
        onClose={() => setDiagOpen(false)}
      >
        {diagLoading ? (
          <LoadingSpinner message="Checking /api/health..." />
        ) : diagError ? (
          <AlertBanner type="error" message={diagError} />
        ) : diagData ? (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-900/80 p-3 border border-white/5">
                <span className="text-xs text-slate-400 block">API Status</span>
                <strong className="text-emerald-400">
                  {diagData.status === 'ok' ? 'Online' : diagData.status}
                </strong>
              </div>
              <div className="rounded-xl bg-slate-900/80 p-3 border border-white/5">
                <span className="text-xs text-slate-400 block">Database</span>
                <strong className={diagData.databaseConnected ? 'text-emerald-400' : 'text-rose-400'}>
                  {diagData.databaseConnected ? 'MongoDB Connected' : 'Disconnected'}
                </strong>
              </div>
              <div className="rounded-xl bg-slate-900/80 p-3 border border-white/5">
                <span className="text-xs text-slate-400 block">Node Version</span>
                <strong>{diagData.runtime?.nodeVersion || 'N/A'}</strong>
              </div>
              <div className="rounded-xl bg-slate-900/80 p-3 border border-white/5">
                <span className="text-xs text-slate-400 block">Heap Used</span>
                <strong>{diagData.runtime?.heapUsedMB ?? 0} MB</strong>
              </div>
            </div>
            <pre className="rounded-xl bg-slate-950 p-3 text-xs text-sky-300 overflow-x-auto border border-white/10">
              {JSON.stringify(diagData, null, 2)}
            </pre>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
