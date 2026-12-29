import Link from "next/link";
import Image from "next/image";
import { getHomepagePropertyTypes } from "@/lib/services/homepage";

export async function BrowsePropertyTypes() {
  const propertyTypes = await getHomepagePropertyTypes();

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          Browse by property type
        </h2>
        <p className="text-sm text-slate-600">
          Find stays that match your travel style
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {propertyTypes.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className="group block overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:shadow-md hover:border-slate-300"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-3">
              <h3 className="font-bold text-slate-900 group-hover:text-[#006ce4] transition-colors text-base">
                {item.name}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {item.count}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
