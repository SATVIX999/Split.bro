export default function AlertBanner({ type = 'error', message, onDismiss }) {
  if (!message) return null;

  const styles = {
    error: 'bg-rose-500/10 border-rose-500/30 text-rose-300',
    success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
    info: 'bg-sky-500/10 border-sky-500/30 text-sky-300',
  };

  const icons = {
    error: 'fa-circle-exclamation',
    success: 'fa-circle-check',
    info: 'fa-circle-info',
  };

  return (
    <div
      role="alert"
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
        styles[type] || styles.info
      }`}
    >
      <div className="flex items-center gap-2.5">
        <i className={`fa-solid ${icons[type] || icons.info}`} />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="opacity-70 hover:opacity-100 transition"
          aria-label="Dismiss"
        >
          <i className="fa-solid fa-xmark" />
        </button>
      )}
    </div>
  );
}
