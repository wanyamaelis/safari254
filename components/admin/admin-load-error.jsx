export function AdminLoadError({ title, message }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div
        role="alert"
        className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-900"
      >
        <h1 className="text-base font-bold">{title}</h1>
        <p className="mt-1">{message}</p>
      </div>
    </div>
  );
}
