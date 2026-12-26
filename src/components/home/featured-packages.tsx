import { ArrowRight, ChefHat } from "lucide-react";
import Link from "next/link";
import { PackageCard } from "@/components/packages/package-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/card";
import type { CateringPackage } from "@/types";

export function FeaturedPackages({ packages }: { packages: CateringPackage[] }) {
  return (
    <section className="bg-[#faf8f3] py-20 border-y border-[#eae8e1]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
              Curated Selection
            </p>
            <h2 className="mt-2 font-display text-3xl text-[#102b24] sm:text-4xl">
              Featured Catering Packages
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#777d77]">
              Hand-picked menus from verified catering partners with transparent
              per-person pricing.
            </p>
          </div>
          <Link href="/packages">
            <Button variant="outline" size="sm">
              View All Packages
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-10">
          {packages.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<ChefHat className="h-6 w-6" />}
              title="New curated packages arriving soon"
              description="Verified catering partners are currently publishing their seasonal menus. Check back shortly or contact our concierge for custom inquiries."
              action={
                <Link href="/packages">
                  <Button variant="secondary">Browse Catalog</Button>
                </Link>
              }
            />
          )}
        </div>
      </div>
    </section>
  );
}
