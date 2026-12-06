import { useEffect, useState } from "react";
import { Row, Col, Form } from "react-bootstrap";
import { Search, SlidersHorizontal } from "lucide-react";
import api from "../api/axios";
import RestaurantCard from "../components/RestaurantCard";
import PagePagination from "../components/PagePagination";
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
    <div className="container-tasty py-5">
      <div>
        <h1 className="h2 fw-bold mb-1">All Restaurants</h1>
        <p className="text-muted-sm mb-0">
          Browse verified restaurants, check live timings, and order fresh food
        </p>
      </div>

      <div className="tasty-card p-3 mt-4">
        <Row className="g-3 align-items-center">
          <Col xs={12} md={6} lg={4}>
            <div className="input-icon-wrap">
              <Search size={16} className="input-icon-left" />
              <Form.Control
                type="text"
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
                placeholder="Search e.g. The Urban Spoon, Bistro..."
                className="tasty-input has-icon-left"
              />
            </div>
          </Col>

          <Col xs={12} sm={6} lg={3}>
            <Form.Control
              type="text"
              value={city}
              onChange={(e) => {
                setPage(1);
                setCity(e.target.value);
              }}
              placeholder="Filter by city (e.g. London)"
              className="tasty-input"
            />
          </Col>

          <Col xs={12} sm={6} lg={3}>
            <div className="d-flex align-items-center gap-2">
              <SlidersHorizontal size={16} className="text-secondary flex-shrink-0" />
              <Form.Select
                value={sort}
                onChange={(e) => {
                  setPage(1);
                  setSort(e.target.value);
                }}
                className="tasty-input"
              >
                <option value="rating">Top Rated</option>
                <option value="createdAt">Newest</option>
                <option value="minOrder">Lowest Min Order</option>
                <option value="RestaurantName">Name (A-Z)</option>
              </Form.Select>
            </div>
          </Col>

          <Col xs={12} lg={2}>
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setOnlyOpen(!onlyOpen);
              }}
              className="btn-tasty-secondary w-100"
              style={{
                borderColor: onlyOpen ? "var(--brand-green)" : undefined,
                backgroundColor: onlyOpen ? "var(--brand-green-light)" : undefined,
                color: onlyOpen ? "var(--brand-green)" : undefined,
              }}
            >
              {onlyOpen ? "✓ Open Now Only" : "Show Open Only"}
            </button>
          </Col>
        </Row>
      </div>

      <div className="mt-4 pt-2">
        {loading ? (
          <CardSkeletonGrid count={8} />
        ) : restaurants.length === 0 ? (
          <div className="tasty-card p-5 text-center">
            <p className="fw-bold mb-1">No restaurants found</p>
            <p className="text-muted-sm mb-0">
              Try clearing your search or city filter.
            </p>
          </div>
        ) : (
          <Row className="g-4">
            {restaurants.map((r) => (
              <Col key={r._id} xs={12} sm={6} lg={3}>
                <RestaurantCard restaurant={r} />
              </Col>
            ))}
          </Row>
        )}
      </div>

      <PagePagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
