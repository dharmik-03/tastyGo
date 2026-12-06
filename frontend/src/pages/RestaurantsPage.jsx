import { useEffect, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import api from "../api/axios";
import RestaurantCard from "../components/RestaurantCard";
import { CardSkeletonGrid } from "../components/LoadingSpinner";

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [sort, setSort] = useState("rating");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page,
          limit: 8,
          sort,
          order: sort === "RestaurantName" || sort === "minOrder" ? "asc" : "desc",
        });
        if (search.trim()) params.set("search", search.trim());
        if (city.trim()) params.set("city", city.trim());
        if (onlyOpen) params.set("isOpen", "true");

        const res = await api.get(`/restaurant/getAllrestaurant?${params}`);
        setRestaurants(res.data.restaurant || []);
        setTotalPages(res.data.totalPages || 1);
      } catch {
        setRestaurants([]);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [search, city, onlyOpen, sort, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900">
            All Restaurants
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Browse verified restaurants, check live timings, and order fresh food
          </p>
        </div>
      </div>

      {/* Filters bar */}
      <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-zinc-100 bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search e.g. The Urban Spoon, Bistro..."
            className="input-field pl-10"
          />
        </div>

        <input
          type="text"
          value={city}
          onChange={(e) => {
            setPage(1);
            setCity(e.target.value);
          }}
          placeholder="Filter by city (e.g. London)"
          className="input-field"
        />

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-zinc-400 shrink-0" />
          <select
            value={sort}
            onChange={(e) => {
              setPage(1);
              setSort(e.target.value);
            }}
            className="input-field"
          >
            <option value="rating">Top Rated</option>
            <option value="createdAt">Newest</option>
            <option value="minOrder">Lowest Min Order</option>
            <option value="RestaurantName">Name (A-Z)</option>
          </select>
        </div>

        <button
          onClick={() => {
            setPage(1);
            setOnlyOpen(!onlyOpen);
          }}
          className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            onlyOpen
              ? "border-brand-green bg-brand-greenLight text-brand-green"
              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
          }`}
        >
          {onlyOpen ? "✓ Open Now Only" : "Show Open Only"}
        </button>
      </div>

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <CardSkeletonGrid count={8} />
        ) : restaurants.length === 0 ? (
          <div className="rounded-2xl border border-zinc-100 bg-white p-14 text-center">
            <p className="text-base font-bold text-zinc-800">
              No restaurants found
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Try clearing your search or city filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {restaurants.map((r) => (
              <RestaurantCard key={r._id} restaurant={r} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-3 text-sm font-semibold text-zinc-600">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
