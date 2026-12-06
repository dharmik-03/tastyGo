import { Link } from "react-router-dom";
import { Row, Col } from "react-bootstrap";
import { Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="tasty-footer">
      <div className="container-tasty py-5">
        <Row className="g-4 py-2">
          <Col xs={12} sm={6} lg={3}>
            <Link to="/" className="d-inline-flex align-items-center">
              <span className="fs-5 fw-bold text-white">
                Tasty<span className="text-brand-orange">Go</span>
              </span>
            </Link>
            <p className="mt-3 small lh-base" style={{ color: "#a1a1aa" }}>
              Discover top local kitchens, order chef-crafted meals, and enjoy
              lightning-fast doorstep delivery.
            </p>
          </Col>

          <Col xs={12} sm={6} lg={3}>
            <h4 className="small fw-bold text-uppercase text-white mb-3">
              Explore
            </h4>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li>
                <Link to="/restaurants" className="footer-link">
                  All Restaurants
                </Link>
              </li>
              <li>
                <Link to="/foods" className="footer-link">
                  Popular Dishes
                </Link>
              </li>
              <li>
                <Link to="/orders" className="footer-link">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/become-partner" className="footer-link">
                  Partner With TastyGo
                </Link>
              </li>
            </ul>
          </Col>

          <Col xs={12} sm={6} lg={3}>
            <h4 className="small fw-bold text-uppercase text-white mb-3">
              Account
            </h4>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li>
                <Link to="/login" className="footer-link">
                  Customer Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="footer-link">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="footer-link">
                  Saved Favorites
                </Link>
              </li>
              <li>
                <Link to="/profile" className="footer-link">
                  Manage Addresses
                </Link>
              </li>
            </ul>
          </Col>

          <Col xs={12} sm={6} lg={3}>
            <h4 className="small fw-bold text-uppercase text-white mb-3">
              Contact Us
            </h4>
            <ul
              className="list-unstyled d-flex flex-column gap-3 small mb-0"
              style={{ color: "#a1a1aa" }}
            >
              <li className="d-flex align-items-center gap-2">
                <MapPin size={16} className="text-brand-orange" />
                Ahmedabad, Gujarat, India
              </li>
              <li className="d-flex align-items-center gap-2">
                <Phone size={16} className="text-brand-green" />
                +91 98765 43210
              </li>
              <li className="d-flex align-items-center gap-2">
                <Mail size={16} className="text-brand-orange" />
                support@tastygo.com
              </li>
            </ul>
          </Col>
        </Row>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} TastyGo Food Delivery. Built with React &
        Node.js.
      </div>
    </footer>
  );
}
