export default function StatCard({
  icon,
  label,
  value,
  subtitle,
  accent = 'blue',
  valueClassName = 'text-slate-50',
}) {
  const accentStyles = {
    blue: 'bg-sky-400/15 text-sky-400',
    purple: 'bg-violet-400/15 text-violet-400',
    green: 'bg-emerald-400/15 text-emerald-400',
    amber: 'bg-amber-400/15 text-amber-400',
  };

  return (
    <div className="glass-card rounded-2xl p-5 flex items-center gap-4 hover:border-sky-400/30 transition">
      <div
        className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center text-lg ${
          accentStyles[accent] || accentStyles.blue
        }`}
      >
        <i className={icon} />
      </div>
      <div className="min-w-0">
        <span className="block text-xs font-medium uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <strong className={`block text-xl font-bold truncate mt-0.5 ${valueClassName}`}>
          {value}
        </strong>
        {subtitle && (
          <small className="block text-xs text-slate-400 mt-0.5 truncate">{subtitle}</small>
        )}
      </div>
    </div>
  );
}
