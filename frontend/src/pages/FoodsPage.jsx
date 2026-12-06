import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Row, Col, Form } from "react-bootstrap";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import FoodCard from "../components/FoodCard";
import PagePagination from "../components/PagePagination";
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
      dispatch(
        showToast({ message: "Please sign in to save favorites", type: "info" })
      );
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
    <div className="container-tasty py-5">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3">
        <div>
          <h1 className="h2 fw-bold mb-1">Explore Full Menu</h1>
          <p className="text-muted-sm mb-0">
            Showing {totalFood} delicious dishes from verified local restaurants
          </p>
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className="btn-tasty-secondary"
          style={{ fontSize: "0.75rem", padding: "0.5rem 1rem" }}
        >
          <RotateCcw size={14} />
          Reset Filters
        </button>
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
                placeholder="Search e.g. Truffle Pasta, Classic Burger..."
                className="tasty-input has-icon-left"
              />
            </div>
          </Col>

          <Col xs={12} sm={6} lg={2}>
            <Form.Select
              value={selectedCategory}
              onChange={(e) => {
                setPage(1);
                setSelectedCategory(e.target.value);
              }}
              className="tasty-input text-capitalize"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </Form.Select>
          </Col>

          <Col xs={12} sm={6} lg={2}>
            <Form.Select
              value={vegFilter}
              onChange={(e) => {
                setPage(1);
                setVegFilter(e.target.value);
              }}
              className="tasty-input"
            >
              <option value="">Veg & Non-Veg</option>
              <option value="true">Pure Veg Only</option>
              <option value="false">Non-Veg Only</option>
            </Form.Select>
          </Col>

          <Col xs={12} sm={6} lg={2}>
            <Form.Select
              value={maxPrice}
              onChange={(e) => {
                setPage(1);
                setMaxPrice(e.target.value);
              }}
              className="tasty-input"
            >
              <option value="">Any Price</option>
              <option value="150">Under ₹150</option>
              <option value="250">Under ₹250</option>
              <option value="350">Under ₹350</option>
            </Form.Select>
          </Col>

          <Col xs={12} sm={6} lg={2}>
            <div className="d-flex align-items-center gap-2">
              <SlidersHorizontal size={16} className="text-secondary flex-shrink-0" />
              <Form.Select
                value={sortOption}
                onChange={(e) => {
                  setPage(1);
                  setSortOption(e.target.value);
                }}
                className="tasty-input"
              >
                <option value="createdAt:desc">Newest First</option>
                <option value="rating:desc">Top Rated</option>
                <option value="price:asc">Price: Low to High</option>
                <option value="price:desc">Price: High to Low</option>
              </Form.Select>
            </div>
          </Col>
        </Row>
      </div>

      <div className="mt-4 pt-2">
        {loading ? (
          <CardSkeletonGrid count={8} />
        ) : foods.length === 0 ? (
          <div className="tasty-card p-5 text-center">
            <p className="fw-bold mb-1">No dishes matched your filters</p>
            <p className="text-muted-sm mb-0">
              Try adjusting your price range or search term.
            </p>
          </div>
        ) : (
          <Row className="g-4">
            {foods.map((item) => (
              <Col key={item._id} xs={12} sm={6} lg={3}>
                <FoodCard
                  food={item}
                  isWishlisted={wishlistIds.includes(item._id)}
                  onToggleWishlist={handleToggleWishlist}
                />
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
