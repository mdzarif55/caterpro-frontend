"use client";

import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, UtensilsCrossed, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { PackageCard } from "@/components/packages/package-card";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import type { CateringPackage, Category } from "@/types";

function PackagesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [categories, setCategories] = useState<Category[]>([]);
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 9, totalPages: 1 });

  // Filter state synced with URL
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "featured");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  useEffect(() => {
    apiRequest<Category[]>("/categories")
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort) params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", "9");

    try {
      const res = await apiRequest<CateringPackage[]>(`/packages?${params.toString()}`);
      setPackages(res.data);
      setMeta({
        total: res.meta?.total ?? res.data.length,
        page: res.meta?.page ?? page,
        limit: res.meta?.limit ?? 9,
        totalPages: res.meta?.totalPages ?? 1,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load catering packages");
    } finally {
      setLoading(false);
    }
  }, [search, category, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const applyUrl = (overrides: Record<string, string | number>) => {
    const next = new URLSearchParams();
    const state: Record<string, string> = {
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      page: String(page),
      ...Object.fromEntries(Object.entries(overrides).map(([k, v]) => [k, String(v)])),
    };
    Object.entries(state).forEach(([k, v]) => {
      if (v && !(k === "page" && v === "1") && !(k === "sort" && v === "featured")) {
        next.set(k, v);
      }
    });
    router.replace(`/packages${next.toString() ? `?${next.toString()}` : ""}`, {
      scroll: false,
    });
  };

  const handleClear = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
    setPage(1);
    router.replace("/packages", { scroll: false });
  };

  const hasFilters = Boolean(search || category || minPrice || maxPrice || sort !== "featured");

  return (
    <div className="bg-[#faf8f3]/50 min-h-screen">
      {/* Header Banner */}
      <div className="border-b border-[#eae8e1] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
            Marketplace Catalog
          </p>
          <h1 className="mt-2 font-display text-3xl text-[#102b24] sm:text-4xl">
            Catering Services & Packages
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#777d77]">
            Browse fixed-price menus from verified partners. Search, filter by occasion
            or budget, and book with zero advance payment.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Filter Bar */}
        <div className="rounded-2xl border border-[#eae8e1] bg-white p-4 shadow-xs sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            {/* Search */}
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#777d77]" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                onKeyDown={(e) => e.key === "Enter" && applyUrl({ page: 1 })}
                placeholder="Search package name..."
                className="pl-9"
              />
            </div>

            {/* Category */}
            <div className="md:col-span-3">
              <Select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                  applyUrl({ category: e.target.value, page: 1 });
                }}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>

            {/* Price Range */}
            <div className="flex gap-2 md:col-span-3">
              <Input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Min BDT"
              />
              <Input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Max BDT"
              />
            </div>

            {/* Sort */}
            <div className="md:col-span-2">
              <Select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                  applyUrl({ sort: e.target.value, page: 1 });
                }}
              >
                <option value="featured">Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </Select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eae8e1] pt-3">
            <div className="flex items-center gap-2 text-xs text-[#777d77]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#c6a46c]" />
              <span>
                Showing <strong className="text-[#252a27]">{packages.length}</strong> of{" "}
                <strong className="text-[#252a27]">{meta.total}</strong> package
                {meta.total === 1 ? "" : "s"}
              </span>
            </div>
            {hasFilters && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#d94b4b] hover:underline cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Results Grid */}
        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white p-4 space-y-3"
                >
                  <Skeleton className="aspect-[16/10] w-full" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-10 w-full mt-2" />
                </div>
              ))}
            </div>
          ) : error ? (
            <EmptyState
              icon={<UtensilsCrossed className="h-6 w-6 text-[#d94b4b]" />}
              title="Could not load packages"
              description={error}
              action={
                <Button variant="secondary" onClick={fetchPackages}>
                  Try Again
                </Button>
              }
            />
          ) : packages.length === 0 ? (
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="No matching packages found"
              description="Try widening your price range, clearing search keywords, or exploring another catering category."
              action={
                hasFilters ? (
                  <Button onClick={handleClear}>Clear Filters</Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && meta.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => {
                const next = page - 1;
                setPage(next);
                applyUrl({ page: next });
              }}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <span className="px-3 text-sm text-[#777d77]">
              Page <strong className="text-[#252a27]">{meta.page}</strong> of{" "}
              <strong className="text-[#252a27]">{meta.totalPages}</strong>
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= meta.totalPages}
              onClick={() => {
                const next = page + 1;
                setPage(next);
                applyUrl({ page: next });
              }}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12">
          <Skeleton className="h-40 w-full" />
        </div>
      }
    >
      <PackagesContent />
    </Suspense>
  );
}
