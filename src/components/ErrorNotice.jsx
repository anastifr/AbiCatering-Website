export default function ErrorNotice({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
    >
      <span>{message}</span>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-full bg-abi-red px-3 py-1 text-xs font-bold text-white hover:bg-red-700"
        >
          Coba lagi
        </button>
      )}
    </div>
  );
}