export default function ProgressBar({ percent, label }) {
  return (
    <div>
      {label && <p className="mb-1 text-sm font-semibold text-stone-700">{label}</p>}
      <div className="h-3 w-full overflow-hidden rounded-full bg-stone-200">
        <div
          className="h-full rounded-full bg-abi-green transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}