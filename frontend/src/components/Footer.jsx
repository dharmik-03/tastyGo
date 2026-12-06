import { Link } from "react-router-dom";
import { UtensilsCrossed, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-zinc-200 bg-zinc-950 text-zinc-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange text-white">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <span className="text-xl font-extrabold text-white">
              Tasty<span className="text-brand-orange">Go</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            Discover top local kitchens, order chef-crafted meals, and enjoy
            lightning-fast doorstep delivery.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">
            Explore
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/restaurants" className="hover:text-brand-orange">
                All Restaurants
              </Link>
            </li>
            <li>
              <Link to="/foods" className="hover:text-brand-orange">
                Popular Dishes
              </Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-brand-orange">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link to="/become-partner" className="hover:text-brand-orange">
                Partner With TastyGo
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">
            Account
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/login" className="hover:text-brand-orange">
                Customer Login
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-brand-orange">
                Create Account
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="hover:text-brand-orange">
                Saved Favorites
              </Link>
            </li>
            <li>
              <Link to="/profile" className="hover:text-brand-orange">
                Manage Addresses
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">
            Contact Us
          </h4>
          <ul className="mt-4 space-y-3 text-sm text-zinc-400">
            <li className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-brand-orange" />
              Ahmedabad, Gujarat, India
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-brand-green" />
              +91 98765 43210
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-brand-orange" />
              support@tastygo.com
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-zinc-800 py-5 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} TastyGo Food Delivery. Built with React & Node.js.
      </div>
    </footer>
  );
}
