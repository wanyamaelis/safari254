const CABIN_OPTIONS = [
  ["economy", "Economy"],
  ["premium_economy", "Premium economy"],
  ["business", "Business"],
  ["first", "First"],
];

const inputClass =
  "h-12 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm font-semibold text-[#1a1a1a] outline-none transition focus:border-[#006ce4] focus:ring-2 focus:ring-[#006ce4]/20";

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1 text-xs font-medium text-[#c10000]">{message}</p>
  );
}

export function LiveFlightSearchForm({ values, errors = {} }) {
  return (
    <form action="/flights/live" method="get" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="live-origin"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#595959]"
          >
            From
          </label>
          <input
            id="live-origin"
            name="origin"
            type="text"
            required
            maxLength={3}
            autoCapitalize="characters"
            placeholder="DXB"
            defaultValue={values.origin || ""}
            className={`${inputClass} uppercase`}
            aria-invalid={Boolean(errors.origin)}
          />
          <FieldError message={errors.origin} />
        </div>

        <div>
          <label
            htmlFor="live-destination"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#595959]"
          >
            To
          </label>
          <input
            id="live-destination"
            name="destination"
            type="text"
            required
            maxLength={3}
            autoCapitalize="characters"
            placeholder="LHR"
            defaultValue={values.destination || ""}
            className={`${inputClass} uppercase`}
            aria-invalid={Boolean(errors.destination)}
          />
          <FieldError message={errors.destination} />
        </div>

        <div>
          <label
            htmlFor="live-departure-date"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#595959]"
          >
            Departure date
          </label>
          <input
            id="live-departure-date"
            name="departureDate"
            type="date"
            required
            defaultValue={values.departureDate || ""}
            className={inputClass}
            aria-invalid={Boolean(errors.departureDate)}
          />
          <FieldError message={errors.departureDate} />
        </div>

        <div>
          <label
            htmlFor="live-cabin-class"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#595959]"
          >
            Cabin
          </label>
          <select
            id="live-cabin-class"
            name="cabinClass"
            defaultValue={values.cabinClass || "economy"}
            className={inputClass}
          >
            {CABIN_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <label
            htmlFor="live-adults"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#595959]"
          >
            Adults
          </label>
          <select
            id="live-adults"
            name="adults"
            defaultValue={values.adults ?? "1"}
            className={inputClass}
          >
            {Array.from({ length: 9 }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="live-children"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#595959]"
          >
            Children
          </label>
          <select
            id="live-children"
            name="children"
            defaultValue={values.children ?? "0"}
            className={inputClass}
          >
            {Array.from({ length: 9 }, (_, index) => index).map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="live-infants"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#595959]"
          >
            Infants
          </label>
          <select
            id="live-infants"
            name="infants"
            defaultValue={values.infants ?? "0"}
            className={inputClass}
          >
            {Array.from({ length: 5 }, (_, index) => index).map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <label className="flex h-12 w-full cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 text-sm font-semibold text-[#1a1a1a]">
            <input
              type="checkbox"
              name="directOnly"
              value="true"
              defaultChecked={Boolean(values.directOnly)}
              className="h-4 w-4 accent-[#006ce4]"
            />
            Non-stop only
          </label>
        </div>
      </div>

      <FieldError message={errors.adults || errors.infants || errors.destination} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#595959]">
          Live fares are quoted by OTAIP open-source agents and held for 24
          hours once reserved.
        </p>
        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#006ce4] px-6 text-sm font-bold text-white transition hover:bg-[#0057b8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#febb02]"
        >
          Search live fares
        </button>
      </div>
    </form>
  );
}
