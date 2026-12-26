import { ArrowRight, Store, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/card";
import { formatBDT } from "@/lib/utils";
import type { CateringPackage } from "@/types";

export function PackageCard({ pkg }: { pkg: CateringPackage }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#eae8e1] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(16,43,36,0.08)]">
      {/* Image */}
      <Link
        href={`/packages/${pkg.id}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#faf8f3]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pkg.image}
          alt={pkg.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <Badge className="border-white/40 bg-white/95 text-[#173d32] backdrop-blur-sm">
            {pkg.category?.name || "Catering"}
          </Badge>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#777d77]">
          <Store className="h-3.5 w-3.5 text-[#c6a46c]" />
          <span className="truncate">
            {pkg.manager?.businessName || pkg.manager?.name || "Verified Partner"}
          </span>
        </div>

        <Link href={`/packages/${pkg.id}`}>
          <h3 className="mt-2 font-display text-xl text-[#252a27] transition-colors group-hover:text-[#173d32] line-clamp-1">
            {pkg.name}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#777d77]">
          {pkg.description}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-[#eae8e1] pt-4">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#777d77]">
                Starting from
              </p>
              <p className="text-lg font-semibold text-[#173d32]">
                {formatBDT(pkg.pricePerPerson)}
                <span className="text-xs font-normal text-[#777d77]"> / person</span>
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-[#faf8f3] px-2.5 py-1 text-xs font-medium text-[#252a27] border border-[#eae8e1]">
              <Users className="h-3.5 w-3.5 text-[#c6a46c]" />
              Min {pkg.minimumGuests}
            </div>
          </div>

          <Link
            href={`/packages/${pkg.id}`}
            className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#faf8f3] text-sm font-medium text-[#173d32] border border-[#eae8e1] transition-colors group-hover:bg-[#173d32] group-hover:text-white group-hover:border-[#173d32]"
          >
            View Details
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
