import { Link } from "react-router-dom";
import { Card } from "react-bootstrap";
import { Star, Clock, MapPin } from "lucide-react";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80";

export default function RestaurantCard({ restaurant }) {
  const cuisines = restaurant.cuisines?.length
    ? restaurant.cuisines.slice(0, 3).join(" • ")
    : "Multi-Cuisine";

  return (
    <Link to={`/restaurants/${restaurant._id}`} className="d-block h-100">
      <Card className="restaurant-card border-0">
        <div className="restaurant-card-media">
          <img
            src={restaurant.Image || FALLBACK_IMAGE}
            alt={restaurant.RestaurantName}
            className="card-zoom-img"
            loading="lazy"
          />
          <div className="restaurant-media-overlay" />

          <span
            className={`status-badge-overlay ${
              restaurant.isOpen ? "open" : "closed"
            }`}
          >
            {restaurant.isOpen ? "Open Now" : "Closed"}
          </span>

          <div className="rating-pill-overlay">
            <Star size={14} fill="#fbbf24" color="#fbbf24" />
            <span>{restaurant.rating ? restaurant.rating.toFixed(1) : "New"}</span>
          </div>

          <div className="delivery-time-overlay">
            <Clock size={14} />
            <span>{restaurant.deliveryTime || "25-35 mins"}</span>
          </div>
        </div>

        <Card.Body className="p-3 d-flex flex-column">
          <h3 className="card-title-link mb-1">{restaurant.RestaurantName}</h3>
          <p className="text-muted-xs fw-medium text-truncate mb-0">
            {cuisines}
          </p>

          <div
            className="mt-auto pt-3 d-flex align-items-center justify-content-between text-muted-xs"
            style={{ borderTop: "1px solid var(--border-light)", marginTop: "0.75rem" }}
          >
            <span className="d-flex align-items-center gap-1 text-truncate">
              <MapPin size={14} className="text-brand-orange flex-shrink-0" />
              {restaurant.City}
            </span>
            <span className="fw-semibold text-dark">
              ₹{restaurant.minOrder ?? 99} min
            </span>
          </div>
        </Card.Body>
      </Card>
    </Link>
  );
}
