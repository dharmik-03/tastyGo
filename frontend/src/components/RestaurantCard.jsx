import { Link } from "react-router-dom";
import { Star, Clock, MapPin } from "lucide-react";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80";

export default function RestaurantCard({ restaurant }) {
  const cuisines = restaurant.cuisines?.length
    ? restaurant.cuisines.slice(0, 3).join(" • ")
    : "Multi-Cuisine";

  return (
    <Link
      to={`/restaurants/${restaurant._id}`}
      className="group block overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-cardHover"
    >
      <div className="relative h-48 overflow-hidden bg-zinc-100">
        <img
          src={restaurant.Image || FALLBACK_IMAGE}
          alt={restaurant.RestaurantName}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Status badge */}
        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-md ${
            restaurant.isOpen
              ? "bg-emerald-500/90 text-white"
              : "bg-zinc-900/80 text-zinc-200"
          }`}
        >
          {restaurant.isOpen ? "Open Now" : "Closed"}
        </span>

        {/* Rating pill */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-zinc-900 shadow-sm">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>{restaurant.rating ? restaurant.rating.toFixed(1) : "New"}</span>
        </div>

        <div className="absolute bottom-3 left-3 text-white">
          <p className="flex items-center gap-1 text-xs font-medium text-white/90">
            <Clock className="h-3.5 w-3.5" />
            {restaurant.deliveryTime || "25-35 mins"}
          </p>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-bold text-zinc-900 group-hover:text-brand-orange">
            {restaurant.RestaurantName}
          </h3>
        </div>
        <p className="mt-1 line-clamp-1 text-xs font-medium text-zinc-500">
          {cuisines}
        </p>

        <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500">
          <span className="flex items-center gap-1 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-orange" />
            {restaurant.City}
          </span>
          <span className="font-semibold text-zinc-700">
            ₹{restaurant.minOrder ?? 99} min
          </span>
        </div>
      </div>
    </Link>
  );
}
