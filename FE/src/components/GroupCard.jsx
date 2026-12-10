import { useState } from 'react';
import { formatINR, getCategoryIconClass, getMemberName } from '../utils/formatters';

export default function GroupCard({
  group,
  isActive,
  currentUserId,
  onSelect,
  onOpenDetails,
  onDelete,
}) {
  const [copied, setCopied] = useState(false);

  const memberCount = Array.isArray(group.members) ? group.members.length : 0;
  const isCreator =
    String(group.createdBy || '').toUpperCase() ===
    String(currentUserId || '').toUpperCase();

  const copyCode = (e) => {
    e.stopPropagation();
    if (!group.groupCode) return;
    navigator.clipboard?.writeText(group.groupCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={`glass-card rounded-2xl p-5 flex flex-col justify-between gap-4 transition border ${
        isActive
          ? 'border-sky-400/70 ring-1 ring-sky-400/30 shadow-lg shadow-sky-500/10'
          : 'border-white/10 hover:border-white/25'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-11 w-11 shrink-0 rounded-xl bg-sky-400/15 text-sky-400 flex items-center justify-center text-lg">
              <i className={getCategoryIconClass(group.category)} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-slate-50 truncate">{group.groupName}</h3>
                {isActive && (
                  <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-400/15 text-emerald-400 border border-emerald-400/30">
                    Active
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-400">
                {group.category || 'Trip'} &bull; {memberCount} member{memberCount !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {isCreator && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(group.groupId, group.groupName)}
              className="text-slate-500 hover:text-rose-400 transition p-1.5 rounded-lg hover:bg-rose-500/10"
              title="Delete Group"
            >
              <i className="fa-solid fa-trash text-xs" />
            </button>
          )}
        </div>

        {group.description && (
          <p className="text-xs text-slate-400 mt-3 line-clamp-2">{group.description}</p>
        )}

        {/* Group Code Pill */}
        <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-900/80 border border-white/5 px-3 py-2">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">
              Invite Code
            </span>
            <code className="text-sm font-bold tracking-widest text-sky-400">
              {group.groupCode}
            </code>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="text-xs px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 transition"
          >
            <i className={`fa-solid ${copied ? 'fa-check text-emerald-400' : 'fa-copy'} mr-1`} />
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        {/* Members chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(group.members || []).slice(0, 4).map((m, idx) => (
            <span
              key={m.memberId || m.userId || idx}
              className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/5"
            >
              {getMemberName(m)}
            </span>
          ))}
          {memberCount > 4 && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-sky-400/10 text-sky-400">
              +{memberCount - 4} more
            </span>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
        <div className="text-xs text-slate-400">
          Spent:{' '}
          <strong className="text-slate-100">{formatINR(group.totalExpenses || 0)}</strong>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenDetails(group.groupId)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 transition"
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => onSelect(group.groupId)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition ${
              isActive
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-sky-400 hover:bg-sky-300 text-[#07111f]'
            }`}
          >
            {isActive ? 'Selected' : 'Set Active'}
          </button>
        </div>
      </div>
    </div>
  );
}
