import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import FoodCard from "../components/FoodCard";
import { CardSkeletonGrid } from "../components/LoadingSpinner";
import { showToast } from "../store/toastSlice";

export default function FoodsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || ""
  );
  const [vegFilter, setVegFilter] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortOption, setSortOption] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalFood, setTotalFood] = useState(0);

  useEffect(() => {
    api
      .get("/category/all")
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setSelectedCategory(searchParams.get("category") || "");
  }, [searchParams]);

  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .get("/user/wishlist")
      .then((res) => setWishlistIds((res.data.wishlist || []).map((f) => f._id)))
      .catch(() => {});
  }, [isAuthenticated]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const [sort, order] = sortOption.split(":");
        const params = new URLSearchParams({
          page,
          limit: 12,
          sort,
          order,
        });
        if (search.trim()) params.set("search", search.trim());
        if (selectedCategory) params.set("category", selectedCategory);
        if (vegFilter !== "") params.set("isVeg", vegFilter);
        if (maxPrice) params.set("maxPrice", maxPrice);

        const res = await api.get(`/food/allFood?${params}`);
        setFoods(res.data.foods || []);
        setTotalPages(res.data.totalPages || 1);
        setTotalFood(res.data.totalFood || 0);
      } catch {
        setFoods([]);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [search, selectedCategory, vegFilter, maxPrice, sortOption, page]);

  const handleToggleWishlist = async (foodId) => {
    if (!isAuthenticated) {
      dispatch(showToast({ message: "Please sign in to save favorites", type: "info" }));
      navigate("/login");
      return;
    }
    try {
      const res = await api.post(`/user/wishlist/toggle/${foodId}`);
      setWishlistIds(res.data.wishlist || []);
      dispatch(showToast(res.data.message));
    } catch (error) {
      dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
    }
  };

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setVegFilter("");
    setMaxPrice("");
    setSortOption("createdAt:desc");
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900">
            Explore Full Menu
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Showing {totalFood} delicious dishes from verified local restaurants
          </p>
        </div>
        <button onClick={resetFilters} className="btn-secondary text-xs">
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Filters
        </button>
      </div>

      {/* Filter Controls */}
      <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-zinc-100 bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search e.g. Truffle Pasta, Classic Burger..."
            className="input-field pl-10"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => {
            setPage(1);
            setSelectedCategory(e.target.value);
          }}
          className="input-field capitalize"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={vegFilter}
          onChange={(e) => {
            setPage(1);
            setVegFilter(e.target.value);
          }}
          className="input-field"
        >
          <option value="">Veg & Non-Veg</option>
          <option value="true">Pure Veg Only</option>
          <option value="false">Non-Veg Only</option>
        </select>

        <select
          value={maxPrice}
          onChange={(e) => {
            setPage(1);
            setMaxPrice(e.target.value);
          }}
          className="input-field"
        >
          <option value="">Any Price</option>
          <option value="150">Under ₹150</option>
          <option value="250">Under ₹250</option>
          <option value="350">Under ₹350</option>
        </select>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-zinc-400 shrink-0" />
          <select
            value={sortOption}
            onChange={(e) => {
              setPage(1);
              setSortOption(e.target.value);
            }}
            className="input-field"
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="rating:desc">Top Rated</option>
            <option value="price:asc">Price: Low to High</option>
            <option value="price:desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Food Grid */}
      <div className="mt-8">
        {loading ? (
          <CardSkeletonGrid count={8} />
        ) : foods.length === 0 ? (
          <div className="rounded-2xl border border-zinc-100 bg-white p-14 text-center">
            <p className="text-base font-bold text-zinc-800">
              No dishes matched your filters
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Try adjusting your price range or search term.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {foods.map((item) => (
              <FoodCard
                key={item._id}
                food={item}
                isWishlisted={wishlistIds.includes(item._id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>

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
