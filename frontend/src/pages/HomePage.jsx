import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  Sparkles,
  Clock,
  ShieldCheck,
  Tag,
  ArrowRight,
  Store,
  Flame,
} from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import RestaurantCard from "../components/RestaurantCard";
import FoodCard from "../components/FoodCard";
import { CardSkeletonGrid } from "../components/LoadingSpinner";
import { showToast } from "../store/toastSlice";

export default function HomePage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [categories, setCategories] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroSearch, setHeroSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    async function loadHomeData() {
      setLoading(true);
      try {
        const [catRes, restRes, foodRes, couponRes] = await Promise.all([
          api.get("/category/all"),
          api.get("/restaurant/getAllrestaurant?limit=8&sort=rating&order=desc"),
          api.get("/food/allFood?limit=8&sort=rating&order=desc"),
          api.get("/coupon/active"),
        ]);

        setCategories(catRes.data.categories || []);
        setRestaurants(restRes.data.restaurant || []);
        setFoods(foodRes.data.foods || []);
        setCoupons(couponRes.data.coupons || []);
      } catch (error) {
        dispatch(showToast({ message: getErrorMessage(error), type: "error" }));
      } finally {
        setLoading(false);
      }
    }

    loadHomeData();
  }, [dispatch]);

  useEffect(() => {
    if (!isAuthenticated) {
      setWishlistIds([]);
      return;
    }
    api
      .get("/user/wishlist")
      .then((res) => {
        setWishlistIds((res.data.wishlist || []).map((item) => item._id));
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (!heroSearch.trim()) {
      navigate("/foods");
      return;
    }
    navigate(`/foods?search=${encodeURIComponent(heroSearch.trim())}`);
  };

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

  const displayedFoods = vegOnly
    ? foods.filter((f) => f.isVeg !== false)
    : foods;

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-emerald-50/70">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-3.5 py-1.5 text-xs font-bold text-brand-orange shadow-xs">
              <Sparkles className="h-3.5 w-3.5" />
              Hot, Fresh & Delivered Under 30 Mins
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
              Craving Something{" "}
              <span className="text-brand-orange">Delicious</span> Today?
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
              Explore authentic local restaurants, freshly cooked thalis,
              wood-fired pizzas, and street-food favorites — delivered right to
              your doorstep.
            </p>

            {/* Search bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-2 shadow-card sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search burgers, pasta, pizza, grill..."
                  className="w-full rounded-xl py-2.5 pl-11 pr-3 text-sm outline-none"
                />
              </div>
              <button type="submit" className="btn-primary py-3 sm:px-7">
                Find Food
              </button>
            </form>

            {/* Trust badges */}
            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-semibold text-zinc-600">
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-orange" />
                25-Min Avg Delivery
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-green" />
                100% Hygienic Kitchens
              </span>
              <span className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-brand-orange" />
                Exclusive Daily Coupons
              </span>
            </div>
          </div>

          {/* Hero Visual Grid */}
          <div className="relative lg:col-span-5">
            <div className="grid grid-cols-2 gap-4">
              <img
                src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80"
                alt="Fresh pizza"
                className="h-52 w-full rounded-3xl object-cover shadow-lg sm:h-64"
              />
              <img
                src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80"
                alt="Authentic Indian thali"
                className="mt-8 h-52 w-full rounded-3xl object-cover shadow-lg sm:h-64"
              />
            </div>

            <div className="absolute -bottom-3 left-4 rounded-2xl border border-zinc-100 bg-white px-4 py-3 shadow-xl">
              <p className="text-xs font-medium text-zinc-500">Customer Rating</p>
              <p className="text-lg font-extrabold text-zinc-900">
                4.8 ★ <span className="text-xs font-semibold text-brand-green">Verified</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Active Coupons Strip */}
      {coupons.length > 0 && (
        <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-200 bg-brand-greenLight/70 px-5 py-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green px-3 py-1 text-xs font-bold text-white">
              <Tag className="h-3.5 w-3.5" />
              Live Offers
            </span>
            <div className="flex flex-wrap gap-3 text-xs font-semibold text-zinc-800 sm:text-sm">
              {coupons.map((c) => (
                <button
                  key={c._id}
                  onClick={() => {
                    navigator.clipboard?.writeText(c.code);
                    dispatch(showToast(`Coupon ${c.code} copied!`));
                  }}
                  className="rounded-xl border border-emerald-300 bg-white px-3 py-1 transition hover:border-brand-green"
                >
                  Use <span className="font-extrabold text-brand-green">{c.code}</span>{" "}
                  — {c.description || `${c.discountValue}${c.discountType === "percentage" ? "%" : "₹"} off`}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Food Categories */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-zinc-900">
              Explore by Category
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Pick a cuisine to jump straight to your favorite flavors
            </p>
          </div>
          <Link
            to="/foods"
            className="flex items-center gap-1 text-sm font-bold text-brand-orange hover:underline"
          >
            All Dishes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/foods?category=${cat._id}`}
              className="group flex flex-col items-center rounded-2xl border border-zinc-100 bg-white p-3.5 text-center shadow-card transition hover:-translate-y-1 hover:border-brand-orange/40"
            >
              <div className="h-16 w-16 overflow-hidden rounded-full bg-orange-50 ring-2 ring-orange-100 transition group-hover:ring-brand-orange">
                <img
                  src={
                    cat.image ||
                    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300"
                  }
                  alt={cat.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="mt-3 text-xs font-bold capitalize text-zinc-800 group-hover:text-brand-orange">
                {cat.name}
              </span>
              <span className="text-[11px] text-zinc-400">
                {cat.foodCount || 0} items
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Top Restaurants */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-zinc-900">
              Top Rated Restaurants
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Handpicked kitchens loved by foodies near you
            </p>
          </div>
          <Link
            to="/restaurants"
            className="flex items-center gap-1 text-sm font-bold text-brand-orange hover:underline"
          >
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          {loading ? (
            <CardSkeletonGrid count={4} />
          ) : restaurants.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-zinc-500">
              No restaurants available yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {restaurants.slice(0, 4).map((rest) => (
                <RestaurantCard key={rest._id} restaurant={rest} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Dishes */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Flame className="h-6 w-6 text-brand-orange" />
              <h2 className="text-2xl font-extrabold text-zinc-900">
                Popular Dishes Right Now
              </h2>
            </div>
            <p className="mt-1 text-sm text-zinc-500">
              Order bestsellers freshly prepared by top chefs
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setVegOnly(!vegOnly)}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                vegOnly
                  ? "border-brand-green bg-brand-greenLight text-brand-green"
                  : "border-zinc-200 bg-white text-zinc-600"
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-brand-green" />
              Pure Veg Only
            </button>
            <Link
              to="/foods"
              className="flex items-center gap-1 text-sm font-bold text-brand-orange hover:underline"
            >
              Full Menu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <CardSkeletonGrid count={8} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {displayedFoods.map((item) => (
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
      </section>

      {/* Partner Banner */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-zinc-900 via-zinc-900 to-orange-950 p-8 text-white shadow-xl sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange/20 px-3 py-1 text-xs font-bold text-brand-orange">
                <Store className="h-3.5 w-3.5" />
                For Restaurant Owners
              </span>
              <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                Grow Your Kitchen With TastyGo
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                List your restaurant, manage your digital menu, accept orders in
                real time, and track earnings from one powerful Partner Studio.
              </p>
            </div>
            <Link to="/become-partner" className="btn-primary px-6 py-3.5 text-sm">
              Register Your Restaurant
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
