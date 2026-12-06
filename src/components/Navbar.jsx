import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Search,
  ShoppingCart,
  ShieldCheck,
  Menu,
  Heart,
  X,
  Tag,
  Building2,
} from "lucide-react";
import { apiRequest } from "../api/client";
import { ALL_CATEGORIES, useStore } from "../context/StoreContext";
import { formatINR } from "./ProductCard";

const QUICK_NAV_CATEGORIES = [
  "Mobiles",
  "Mobile Covers & Cases",
  "Dry Fruits & Nuts",
  "Food & Gourmet",
  "TV & Entertainment",
  "Refrigerators",
  "Watches",
  "Laptops & Tablets",
  "Men's & Women's Fashion",
  "Toys & Gaming",
];

export default function Navbar() {
  const {
    user,
    cartCount,
    wishlist,
    deliveryLocation,
    setLocationModalOpen,
    category,
    setCategory,
    setBrand,
    setSearchQuery,
    dealsOnly,
    setDealsOnly,
    clearAllFilters,
    setDrawerOpen,
  } = useStore();
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState({ categories: [], brands: [], products: [] });
  const [showDropdown, setShowDropdown] = useState(false);
  const searchWrapRef = useRef(null);
  const navigate = useNavigate();

  // Live debounced search suggestions
  useEffect(() => {
    const q = input.trim();
    if (!q) {
      setSuggestions({ categories: [], brands: [], products: [] });
      return;
    }
    const timer = setTimeout(() => {
      apiRequest(`/products/suggestions?q=${encodeURIComponent(q)}`)
        .then((res) =>
          setSuggestions({
            categories: Array.isArray(res?.categories) ? res.categories : [],
            brands: Array.isArray(res?.brands) ? res.brands : [],
            products: Array.isArray(res?.products) ? res.products : [],
          })
        )
        .catch(() => {});
    }, 140);
    return () => clearTimeout(timer);
  }, [input]);

  // Dismiss dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const scrollCatalog = () => {
    setTimeout(() => {
      document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setShowDropdown(false);
    setBrand("All");
    setDealsOnly(false);
    setSearchQuery(input);
    navigate("/");
    scrollCatalog();
  };

  const selectCategory = (cat) => {
    setShowDropdown(false);
    setDealsOnly(false);
    setBrand("All");
    setCategory(cat);
    navigate("/");
    if (cat !== "All") scrollCatalog();
  };

  const pickCategoryFromSuggest = (catName) => {
    setShowDropdown(false);
    setInput("");
    setSearchQuery("");
    setBrand("All");
    setDealsOnly(false);
    setCategory(catName);
    navigate("/");
    scrollCatalog();
  };

  const pickBrandFromSuggest = (brandName) => {
    setShowDropdown(false);
    setInput(brandName);
    setSearchQuery("");
    setDealsOnly(false);
    setCategory("All");
    setBrand(brandName);
    navigate("/");
    scrollCatalog();
  };

  const toggleDeals = () => {
    setShowDropdown(false);
    setCategory("All");
    setBrand("All");
    setDealsOnly(true);
    navigate("/");
    scrollCatalog();
  };

  const hasSuggestItems =
    suggestions.categories.length > 0 ||
    suggestions.brands.length > 0 ||
    suggestions.products.length > 0;

  return (
    <header className="amz-header">
      <div className="amz-topbar">
        <Link
          to="/"
          className="amz-logo"
          onClick={() => {
            clearAllFilters();
            setInput("");
          }}
        >
          <span className="logo-main">AmazeCart</span>
          <span className="logo-dot">.in</span>
        </Link>

        <button
          type="button"
          className="amz-loc amz-loc-btn hide-sm"
          onClick={() => setLocationModalOpen(true)}
          title="Update delivery pincode"
        >
          <MapPin size={16} />
          <div>
            <span className="loc-sub">Deliver to</span>
            <span className="loc-main">
              {deliveryLocation?.city || "Greater Noida"} {deliveryLocation?.pincode || "203201"}
            </span>
          </div>
        </button>

        <div className="amz-search-outer" ref={searchWrapRef}>
          <form className="amz-search" onSubmit={handleSearch}>
            <select
              aria-label="Category filter"
              value={category}
              onChange={(e) => selectCategory(e.target.value)}
            >
              <option value="All">All (20)</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Search phones, covers, dry fruits, fridge, TV, watch, Samsung, Apple..."
              value={input}
              onFocus={() => setShowDropdown(true)}
              onChange={(e) => {
                setInput(e.target.value);
                setShowDropdown(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setShowDropdown(false);
              }}
            />
            {input && (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search"
                onClick={() => {
                  setInput("");
                  setSearchQuery("");
                }}
              >
                <X size={15} />
              </button>
            )}
            <button type="submit" aria-label="Search">
              <Search size={19} />
            </button>
          </form>

          {showDropdown && input.trim().length > 0 && hasSuggestItems && (
            <div className="search-suggest-box" role="listbox">
              {suggestions.categories.length > 0 && (
                <div className="suggest-group">
                  <div className="suggest-label">Departments</div>
                  {suggestions.categories.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      className="suggest-row"
                      onClick={() => pickCategoryFromSuggest(c.name)}
                    >
                      <Tag size={14} color="#007185" />
                      <span>
                        Search in <strong>{c.name}</strong> ({c.count} items)
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {suggestions.brands.length > 0 && (
                <div className="suggest-group">
                  <div className="suggest-label">Companies / Brands</div>
                  <div className="suggest-brand-chips">
                    {suggestions.brands.map((b) => (
                      <button
                        key={b.name}
                        type="button"
                        className="suggest-brand-pill"
                        onClick={() => pickBrandFromSuggest(b.name)}
                      >
                        <Building2 size={12} />
                        <span>{b.name} ({b.count})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {suggestions.products.length > 0 && (
                <div className="suggest-group">
                  <div className="suggest-label">Products</div>
                  {suggestions.products.map((p) => (
                    <Link
                      key={p._id}
                      to={`/product/${p._id}`}
                      className="suggest-prod-row"
                      onClick={() => setShowDropdown(false)}
                    >
                      <img src={p.image} alt={p.title} />
                      <div className="suggest-prod-meta">
                        <span className="suggest-prod-title">{p.title}</span>
                        <small>
                          {p.brand} &bull; {p.category}
                        </small>
                      </div>
                      <strong className="suggest-prod-price">₹{formatINR(p.price)}</strong>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="amz-actions">
          {user ? (
            <Link to="/account" className="amz-nav-item">
              <span className="nav-sub">
                <ShieldCheck size={12} style={{ display: "inline", marginRight: 3 }} />
                {user.phone || user.email}
              </span>
              <span className="nav-main">Hello, {user.name}</span>
            </Link>
          ) : (
            <Link to="/login" className="amz-nav-item nav-login-cta">
              <span className="nav-sub">Hello, sign in</span>
              <span className="nav-main">Account &amp; Sign in</span>
            </Link>
          )}

          <Link to="/wishlist" className="amz-nav-item hide-sm">
            <span className="nav-sub">Saved ({wishlist.length})</span>
            <span className="nav-main">
              <Heart size={13} style={{ display: "inline", marginRight: 3 }} />
              Wishlist
            </span>
          </Link>

          <Link to="/orders" className="amz-nav-item">
            <span className="nav-sub">Returns</span>
            <span className="nav-main">&amp; Orders</span>
          </Link>

          <Link to="/cart" className="amz-cart-btn">
            <div className="cart-icon-wrap">
              <ShoppingCart size={24} />
              <span key={cartCount} className="cart-badge cart-pop">{cartCount}</span>
            </div>
            <span className="nav-main hide-sm">Cart</span>
          </Link>
        </div>
      </div>

      <nav className="amz-subnav" aria-label="Categories">
        <button className="sub-item all-menu-btn" onClick={() => setDrawerOpen(true)}>
          <Menu size={16} /> All (20)
        </button>

        <button
          className={dealsOnly ? "sub-item active live-deals-tab" : "sub-item live-deals-tab"}
          onClick={toggleDeals}
        >
          <span className="live-dot" />
          Today&apos;s Deals
        </button>

        {QUICK_NAV_CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={!dealsOnly && category === cat ? "sub-item active" : "sub-item"}
            onClick={() => selectCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>
    </header>
  );
}
