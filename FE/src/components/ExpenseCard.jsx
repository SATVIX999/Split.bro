import { formatINR, formatShortDate, getCategoryIconClass } from '../utils/formatters';

export default function ExpenseCard({ expense, canDelete = false, onDelete }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-slate-900/70 border border-white/5 px-4 py-3 hover:border-white/15 transition">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-11 w-11 shrink-0 rounded-xl bg-sky-400/15 text-sky-400 flex items-center justify-center text-base">
          <i className={getCategoryIconClass(expense.category)} />
        </div>
        <div className="min-w-0">
          <strong className="block text-sm font-semibold text-slate-100 truncate">
            {expense.title}
          </strong>
          <span className="block text-xs text-slate-400 truncate">
            Paid by {expense.payerName || expense.payerId} &bull;{' '}
            {formatShortDate(expense.date || expense.createdAt)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          <strong className="block text-sm font-bold text-slate-50">
            {formatINR(expense.amount)}
          </strong>
          <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-md bg-sky-400/10 text-sky-400">
            {expense.category || 'Food'} &bull; {expense.splitType || 'equal'}
          </span>
        </div>
        {canDelete && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(expense.expenseId)}
            className="h-8 w-8 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 flex items-center justify-center transition"
            title="Delete Expense"
          >
            <i className="fa-solid fa-trash text-xs" />
          </button>
        )}
      </div>
    </div>
  );
}
