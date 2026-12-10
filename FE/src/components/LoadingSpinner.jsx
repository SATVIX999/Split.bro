export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-slate-400">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-sky-400/20 border-t-sky-400 mb-3" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
