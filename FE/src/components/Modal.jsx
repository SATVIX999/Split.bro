export default function Modal({ isOpen, title, icon, onClose, children, maxWidth = 'max-w-lg' }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        className={`glass-card w-full ${maxWidth} rounded-2xl p-6 shadow-2xl border border-white/10 max-h-[90vh] overflow-y-auto`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4 mb-5">
          <h3 className="text-lg font-semibold text-slate-50 flex items-center gap-2.5">
            {icon && <i className={`${icon} text-sky-400`} />}
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center transition"
            aria-label="Close modal"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
