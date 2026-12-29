export function TabContentMockup({ children, title }) {
  return (
    <div>
      <h2 className="mb-4 text-xl font-bold text-[#003580]">{title}</h2>
      <div className="flex flex-col gap-6">{children}</div>
    </div>
  );
}
