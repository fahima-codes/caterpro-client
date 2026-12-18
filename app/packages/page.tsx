"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FilterX, Search, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { PackageCard } from "@/components/packages/PackageCard";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { PackageCardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { Category, CateringPackage } from "@/types";

interface PackagesResponse {
  data: CateringPackage[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

function PackagesCatalogContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const { data: session } = useSession();

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    apiFetch<{ data: Category[] }>("/api/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setSavedIds(new Set());
      return;
    }
    apiFetch<{ data: { packageIds: string[] } }>("/api/wishlist", { auth: true })
      .then((res) => setSavedIds(new Set(res.data?.packageIds || [])))
      .catch(() => {});
  }, [session?.user]);

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (debouncedSearch) qs.set("search", debouncedSearch);
      if (category && category !== "all") qs.set("category", category);
      if (minPrice) qs.set("minPrice", minPrice);
      if (maxPrice) qs.set("maxPrice", maxPrice);
      qs.set("sort", sort);
      qs.set("page", String(page));
      qs.set("limit", "9");

      const res = await apiFetch<PackagesResponse>(`/api/packages?${qs.toString()}`);
      setPackages(res.data || []);
      setPagination(
        res.pagination || { total: 0, page: 1, limit: 9, totalPages: 1 }
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load catering packages"
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const handleClearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  };

  const handleToggleSave = async (packageId: string) => {
    if (!session?.user) {
      toast.info("Please sign in to save favorite packages");
      return;
    }
    try {
      const res = await apiFetch<{ saved: boolean; message: string }>(
        `/api/wishlist/${packageId}`,
        { method: "POST", auth: true }
      );
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (res.saved) next.add(packageId);
        else next.delete(packageId);
        return next;
      });
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update wishlist");
    }
  };

  const hasActiveFilters =
    Boolean(search) ||
    category !== "all" ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    sort !== "newest";

  return (
    <div className="bg-[#FAF8F5] min-h-[85vh] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-block rounded-full bg-amber-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800 border border-amber-200">
              Catering Catalog
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-stone-900 sm:text-4xl">
              Explore All Catering Packages
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">
              Compare transparent fixed per-person pricing and full course menus.
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700">
            Showing <span className="text-amber-800">{pagination.total}</span>{" "}
            available package{pagination.total === 1 ? "" : "s"}
          </div>
        </div>

        {/* Search, Filter & Sort Controls */}
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500 mb-4">
            <SlidersHorizontal className="h-4 w-4 text-amber-700" />
            Search & Filter Packages
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by package name or caterer..."
                className="pl-10"
              />
            </div>

            <div className="lg:col-span-3">
              <Select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="lg:col-span-2">
              <Input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Min BDT/guest"
              />
            </div>

            <div className="lg:col-span-2">
              <Input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Max BDT/guest"
              />
            </div>

            <div className="lg:col-span-3">
              <Select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="newest">Sort: Featured & Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </Select>
            </div>

            {hasActiveFilters && (
              <div className="lg:col-span-2 flex items-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearFilters}
                  className="w-full"
                >
                  <FilterX className="h-4 w-4" />
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Packages Grid */}
        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <PackageCardSkeleton key={i} />
              ))}
            </div>
          ) : packages.length === 0 ? (
            <EmptyState
              title="No Catering Packages Matched"
              description="Try widening your price range, clearing the search term, or selecting a different catering category."
              action={
                <Button variant="primary" onClick={handleClearFilters}>
                  Reset All Filters
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard
                  key={pkg._id}
                  pkg={pkg}
                  isSaved={savedIds.has(pkg._id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="text-sm font-semibold text-stone-700">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            >
              Next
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
        <div className="mx-auto max-w-7xl px-4 py-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <PackageCardSkeleton key={i} />
          ))}
        </div>
      }
    >
      <PackagesCatalogContent />
    </Suspense>
  );
}
