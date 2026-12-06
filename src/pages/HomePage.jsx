import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Flame,
  SearchX,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Truck,
  X,
} from "lucide-react";
import { apiRequest } from "../api/client";
import { ALL_CATEGORIES, useStore } from "../context/StoreContext";
import ProductCard, { formatINR } from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/Skeletons";

const HERO_SLIDES = [
  {
    tag: "Great Indian Tech, Phones & Covers Fest",
    title: "Up to 40% Off Phones, Covers & Laptops",
    subtitle:
      "Compare Apple iPhone 15 Pro Max, Samsung S24 Ultra, OnePlus 12, Google Pixel 8a & Spigen MagSafe covers.",
    ctaLabel: "Explore Mobiles",
    targetCat: "Mobiles",
    heroImg: "/products/phone_iphone.svg",
    heroBadge: "Top Brands",
    bg: "linear-gradient(125deg, #0b1120 0%, #172554 48%, #0284c7 100%)",
  },
  {
    tag: "TVs, Refrigerators & Luxury Watches",
    title: "4K QLED TVs, Fridges & Branded Watches",
    subtitle:
      "Shop Sony Bravia, Samsung Convertible Fridge, Whirlpool 3-Door, Titan, Casio G-Shock & Apple Watch.",
    ctaLabel: "Shop Refrigerators",
    targetCat: "Refrigerators",
    heroImg: "/products/fridge_sidebyside.svg",
    heroBadge: "No-Cost EMI",
    bg: "linear-gradient(125deg, #17153b 0%, #312e81 52%, #0e7490 100%)",
  },
  {
    tag: "Dry Fruits, Food Items & 20 Departments",
    title: "California Almonds, Gourmet Food & More",
    subtitle:
      "Discover Happilo, Farmley, Nutraj dry fruits, Nescafe Gold, Haldiram's snacks across all 20 categories.",
    ctaLabel: "Explore Dry Fruits",
    targetCat: "Dry Fruits & Nuts",
    heroImg: "/products/dryfruits_mix.svg",
    heroBadge: "Fresh Harvest",
    bg: "linear-gradient(125deg, #064e3b 0%, #0f766e 52%, #b45309 100%)",
  },
];

const CATEGORY_THEMES = {
  Mobiles: { bg: "#eff6ff", border: "#bfdbfe", glow: "rgba(37, 99, 235, 0.16)" },
  "Mobile Covers & Cases": { bg: "#f0f9ff", border: "#bae6fd", glow: "rgba(2, 132, 199, 0.15)" },
  "Dry Fruits & Nuts": { bg: "#fefce8", border: "#fde047", glow: "rgba(202, 138, 4, 0.16)" },
  "Food & Gourmet": { bg: "#ecfdf5", border: "#a7f3d0", glow: "rgba(5, 150, 105, 0.15)" },
  "TV & Entertainment": { bg: "#f5f3ff", border: "#ddd6fe", glow: "rgba(124, 58, 237, 0.16)" },
  Refrigerators: { bg: "#ecfeff", border: "#a5f3fc", glow: "rgba(6, 182, 212, 0.16)" },
  Watches: { bg: "#fff7ed", border: "#fed7aa", glow: "rgba(234, 88, 12, 0.15)" },
  "Washing Machines & AC": { bg: "#f1f5f9", border: "#cbd5e1", glow: "rgba(71, 85, 105, 0.15)" },
  "Laptops & Tablets": { bg: "#eef2ff", border: "#c7d2fe", glow: "rgba(79, 70, 229, 0.16)" },
  "Audio & Headphones": { bg: "#fdf4ff", border: "#f5d0fe", glow: "rgba(192, 38, 211, 0.14)" },
  "Cameras & Accessories": { bg: "#f8fafc", border: "#cbd5e1", glow: "rgba(15, 23, 42, 0.12)" },
  "Kitchen Appliances": { bg: "#fff1f2", border: "#fecdd3", glow: "rgba(225, 29, 72, 0.14)" },
  "Home & Furniture": { bg: "#fef3c7", border: "#fde68a", glow: "rgba(217, 119, 6, 0.14)" },
  "Men's & Women's Fashion": { bg: "#fdf2f8", border: "#fbcfe8", glow: "rgba(219, 39, 119, 0.15)" },
  "Bags & Luggage": { bg: "#f0fdfa", border: "#99f6e4", glow: "rgba(13, 148, 136, 0.15)" },
  "Beauty & Personal Care": { bg: "#fef2f2", border: "#fecaca", glow: "rgba(225, 29, 72, 0.15)" },
  "Sports & Fitness": { bg: "#f0fdf4", border: "#bbf7d0", glow: "rgba(22, 163, 74, 0.15)" },
  "Books & Stationery": { bg: "#fffbeb", border: "#fef08a", glow: "rgba(217, 119, 6, 0.14)" },
  "Toys & Gaming": { bg: "#eef2ff", border: "#c7d2fe", glow: "rgba(79, 70, 229, 0.16)" },
  "Car & Motorbike": { bg: "#f8fafc", border: "#94a3b8", glow: "rgba(30, 41, 59, 0.15)" },
};

const PRICE_RANGES = [
  { id: "all", label: "All Prices", min: "", max: "" },
  { id: "under1500", label: "Under ₹1,500", min: "", max: 1500 },
  { id: "1500_10000", label: "₹1,500 – ₹10,000", min: 1500, max: 10000 },
  { id: "10000_40000", label: "₹10,000 – ₹40,000", min: 10000, max: 40000 },
  { id: "over40000", label: "Over ₹40,000", min: 40000, max: "" },
];

export default function HomePage() {
  const {
    category,
    setCategory,
    brand,
    setBrand,
    searchQuery,
    setSearchQuery,
    priceRange,
    setPriceRange,
    minRating,
    setMinRating,
    primeOnly,
    setPrimeOnly,
    dealsOnly,
    setDealsOnly,
    sort,
    setSort,
    clearAllFilters,
    setOtpOpen,
    user,
    cartCount,
    wishlist,
    recentlyViewed,
  } = useStore();

  const [slideIdx, setSlideIdx] = useState(0);
  const [products, setProducts] = useState([]);
  const [categoriesMeta, setCategoriesMeta] = useState([]);
  const [brandsMeta, setBrandsMeta] = useState([]);
  const [topDeals, setTopDeals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    apiRequest("/products/categories")
      .then((list) => setCategoriesMeta(Array.isArray(list) ? list : []))
      .catch(() => {});
    apiRequest("/products?deals=true&sort=discount")
      .then((list) => setTopDeals(Array.isArray(list) ? list.slice(0, 10) : []))
      .catch(() => {});
    apiRequest("/products?sort=bestseller")
      .then((list) => setBestSellers(Array.isArray(list) ? list.slice(0, 8) : []))
      .catch(() => {});
    apiRequest("/products?minRating=4.6&sort=rating")
      .then((list) => setRecommended(Array.isArray(list) ? list.slice(0, 8) : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const q = category && category !== "All" ? `?category=${encodeURIComponent(category)}` : "";
    apiRequest(`/products/brands${q}`)
      .then((list) => setBrandsMeta(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, [category]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category && category !== "All") params.set("category", category);
    if (brand && brand !== "All") params.set("brand", brand);
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    const pr = PRICE_RANGES.find((r) => r.id === priceRange);
    if (pr && pr.min !== "") params.set("minPrice", pr.min);
    if (pr && pr.max !== "") params.set("maxPrice", pr.max);
    if (minRating > 0) params.set("minRating", minRating);
    if (primeOnly) params.set("prime", "true");
    if (dealsOnly) params.set("deals", "true");
    if (sort !== "featured") params.set("sort", sort);

    apiRequest(`/products?${params.toString()}`)
      .then((list) => {
        setProducts(Array.isArray(list) ? list : []);
        setError("");
      })
      .catch((err) => {
        setProducts([]);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [category, brand, searchQuery, priceRange, minRating, primeOnly, dealsOnly, sort]);

  const jumpToCatalogCategory = (cat) => {
    setDealsOnly(false);
    setBrand("All");
    setCategory(cat);
    document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const slide = HERO_SLIDES[slideIdx];
  const hasActiveFilters =
    category !== "All" ||
    brand !== "All" ||
    searchQuery.trim() ||
    priceRange !== "all" ||
    minRating > 0 ||
    primeOnly ||
    dealsOnly;

  return (
    <div className="home-wrap page-enter">
      {/* Multi-slide Hero Carousel */}
      <section className="hero-carousel" style={{ background: slide.bg }}>
        <div className="hero-orb hero-orb-a" aria-hidden="true" />
        <div className="hero-orb hero-orb-b" aria-hidden="true" />

        <button
          className="carousel-arrow left"
          onClick={() =>
            setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
          }
          aria-label="Previous slide"
        >
          <ChevronLeft size={26} />
        </button>

        <div className="hero-content hero-slide-anim" key={slideIdx}>
          <span className="hero-tag">
            <Sparkles size={14} /> {slide.tag}
          </span>
          <h1>{slide.title}</h1>
          <p>{slide.subtitle}</p>
          <div className="hero-ctas">
            <button
              className="btn-amazon-primary btn-glow"
              onClick={() => jumpToCatalogCategory(slide.targetCat)}
            >
              {slide.ctaLabel}
            </button>
            {!user && (
              <Link to="/login" className="btn-amazon-secondary hero-ghost-btn">
                Sign in to AmazeCart
              </Link>
            )}
          </div>
        </div>

        <div className="hero-visual-right hide-sm">
          <div className="hero-product-showcase" key={`shot-${slideIdx}`}>
            <img src={slide.heroImg} alt={slide.title} />
            <span className="hero-shot-badge">{slide.heroBadge}</span>
          </div>
          <div className="hero-perks">
            <div>
              <ShieldCheck size={20} />
              <span>Email, Mobile OTP &amp; Password Auth</span>
            </div>
            <div>
              <Truck size={20} />
              <span>FREE Delivery above ₹499</span>
            </div>
            <div>
              <Flame size={20} />
              <span>20 Categories &bull; Top Companies</span>
            </div>
          </div>
        </div>

        <div className="carousel-dots">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              className={idx === slideIdx ? "dot active" : "dot"}
              onClick={() => setSlideIdx(idx)}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>

        <button
          className="carousel-arrow right"
          onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
          aria-label="Next slide"
        >
          <ChevronRight size={26} />
        </button>
      </section>

      {/* Amazon 4-Up Quad Bento Showcase */}
      <section className="bento-grid">
        <div className="bento-card accent-blue stagger-card" style={{ "--stagger": 0 }}>
          <h3>TVs, Fridges &amp; Home Appliances</h3>
          <div className="bento-quad">
            <button onClick={() => jumpToCatalogCategory("TV & Entertainment")}>
              <img src="/products/tv.jpg" alt="QLED TV" />
              <span>Samsung &amp; Sony TVs</span>
            </button>
            <button onClick={() => jumpToCatalogCategory("Refrigerators")}>
              <img src="/products/fridge_doubledoor.svg" alt="Refrigerator" />
              <span>LG &amp; Whirlpool Fridges</span>
            </button>
            <button onClick={() => jumpToCatalogCategory("Washing Machines & AC")}>
              <img src="/products/washer.jpg" alt="Washing Machine" />
              <span>Washers &amp; ACs</span>
            </button>
            <button onClick={() => jumpToCatalogCategory("Kitchen Appliances")}>
              <img src="/products/cooktop.jpg" alt="Cooktop" />
              <span>Kitchen Appliances</span>
            </button>
          </div>
          <button className="bento-link" onClick={() => jumpToCatalogCategory("Refrigerators")}>
            Explore Fridges &amp; TVs
          </button>
        </div>

        <div className="bento-card accent-rose stagger-card" style={{ "--stagger": 1 }}>
          <h3>Phones, MagSafe Covers &amp; Watches</h3>
          <div className="bento-quad">
            <button onClick={() => jumpToCatalogCategory("Mobiles")}>
              <img src="/products/phone_iphone.svg" alt="iPhone" />
              <span>Apple &amp; Samsung 5G</span>
            </button>
            <button onClick={() => jumpToCatalogCategory("Mobile Covers & Cases")}>
              <img src="/products/cover_magsafe.svg" alt="Phone Cover" />
              <span>Spigen &amp; MagSafe Covers</span>
            </button>
            <button onClick={() => jumpToCatalogCategory("Watches")}>
              <img src="/products/watch.jpg" alt="Titan Watch" />
              <span>Titan &amp; Fossil Watches</span>
            </button>
            <button onClick={() => jumpToCatalogCategory("Watches")}>
              <img src="/products/watch_gshock.svg" alt="G-Shock" />
              <span>Casio &amp; Apple Watch</span>
            </button>
          </div>
          <button className="bento-link" onClick={() => jumpToCatalogCategory("Mobile Covers & Cases")}>
            Shop Phones &amp; Covers
          </button>
        </div>

        <div className="bento-card accent-emerald stagger-card" style={{ "--stagger": 2 }}>
          <h3>Dry Fruits, Gourmet Food &amp; Lifestyle</h3>
          <div className="bento-quad">
            <button onClick={() => jumpToCatalogCategory("Dry Fruits & Nuts")}>
              <img src="/products/almonds.svg" alt="Dry Fruits" />
              <span>Happilo &amp; Farmley Nuts</span>
            </button>
            <button onClick={() => jumpToCatalogCategory("Food & Gourmet")}>
              <img src="/products/food_coffee.svg" alt="Food Items" />
              <span>Nescafe &amp; Haldiram&apos;s</span>
            </button>
            <button onClick={() => jumpToCatalogCategory("Men's & Women's Fashion")}>
              <img src="/products/shoes.jpg" alt="Nike Shoes" />
              <span>Nike &amp; Puma Shoes</span>
            </button>
            <button onClick={() => jumpToCatalogCategory("Toys & Gaming")}>
              <img src="/products/console.jpg" alt="PlayStation" />
              <span>Sony PS5 &amp; Gaming</span>
            </button>
          </div>
          <button className="bento-link" onClick={() => jumpToCatalogCategory("Dry Fruits & Nuts")}>
            Explore Food &amp; Dry Fruits
          </button>
        </div>

        <div className="bento-card bento-auth-card accent-amber stagger-card" style={{ "--stagger": 3 }}>
          {user ? (
            <>
              <h3>Welcome back, {user.name}</h3>
              <p className="bento-sub">{user.phone || user.email}</p>
              <div className="bento-stats">
                <Link to="/cart">
                  <strong>{cartCount}</strong>
                  <span>In Cart</span>
                </Link>
                <Link to="/wishlist">
                  <strong>{wishlist.length}</strong>
                  <span>Saved</span>
                </Link>
              </div>
              <Link to="/orders" className="btn-amazon-primary full">
                Track Your Orders
              </Link>
              <Link to="/account" className="bento-link">
                Manage Account &amp; Address
              </Link>
            </>
          ) : (
            <>
              <h3>Sign in for your best experience</h3>
              <p className="bento-sub">
                Sign in with Email, Mobile Number, Password, or instant 6-digit OTP.
              </p>
              <Link to="/login" className="btn-amazon-primary full btn-glow">
                Sign in securely
              </Link>
              <button className="bento-mini-promo bento-promo-btn" onClick={() => setOtpOpen(true)}>
                <img src="/products/smartphone.jpg" alt="Deals" />
                <span>Quick OTP &amp; Password sign-in modal available!</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* Today's Blockbuster Deals Strip */}
      {topDeals.length > 0 && (
        <section className="strip-panel stagger-card" style={{ "--stagger": 2 }}>
          <div className="strip-header">
            <h2>
              <Flame size={20} color="#cc0c39" /> Today&apos;s Blockbuster Deals
              <span className="live-pill">LIVE</span>
            </h2>
            <button
              className="bento-link"
              onClick={() => {
                clearAllFilters();
                setDealsOnly(true);
                setSort("discount");
                document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              See all deals
            </button>
          </div>

          <div className="deals-scroll">
            {topDeals.map((d) => {
              const disc = Math.round(((d.mrp - d.price) / d.mrp) * 100);
              return (
                <Link key={d._id} to={`/product/${d._id}`} className="deal-mini-card">
                  <img src={d.image} alt={d.title} />
                  <div className="deal-mini-tags">
                    <span className="deal-pct-pill">Up to {disc}% off</span>
                    <span className="deal-ltd">{d.brand}</span>
                  </div>
                  <p className="deal-mini-title">{d.title}</p>
                  <div className="deal-mini-price">
                    <strong>₹{formatINR(d.price)}</strong>
                    <span>M.R.P.: ₹{formatINR(d.mrp)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Shop All 20 Categories Strip */}
      {categoriesMeta.length > 0 && (
        <section className="strip-panel">
          <div className="strip-header">
            <h2>Shop by Category (All {categoriesMeta.length} Departments)</h2>
          </div>
          <div className="cat-tiles-grid">
            {categoriesMeta.map((cat, idx) => {
              const theme = CATEGORY_THEMES[cat.name] || {
                bg: "#f8fafc",
                border: "#cbd5e1",
                glow: "rgba(15, 23, 42, 0.1)",
              };
              return (
                <button
                  key={cat.name}
                  style={{
                    "--stagger": idx % 10,
                    "--tile-bg": theme.bg,
                    "--tile-border": theme.border,
                    "--tile-glow": theme.glow,
                  }}
                  className={category === cat.name ? "cat-tile pastel-tile stagger-card active" : "cat-tile pastel-tile stagger-card"}
                  onClick={() => jumpToCatalogCategory(cat.name)}
                >
                  <div className="cat-img-halo">
                    <img src={cat.sampleImage} alt={cat.name} />
                  </div>
                  <strong>{cat.name}</strong>
                  <span>{cat.count} items &bull; From ₹{formatINR(cat.minPrice)}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Best Sellers & Trending Showcase */}
      {bestSellers.length > 0 && (
        <section className="strip-panel">
          <div className="strip-header">
            <h2>
              <TrendingUp size={20} color="#0284c7" /> Best Sellers &amp; Trending Products
            </h2>
            <button
              className="bento-link"
              onClick={() => {
                clearAllFilters();
                setSort("bestseller");
                document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              View all Best Sellers
            </button>
          </div>
          <div className="deals-scroll">
            {bestSellers.map((b, i) => (
              <Link key={b._id} to={`/product/${b._id}`} className="deal-mini-card">
                <img src={b.image} alt={b.title} />
                <div className="deal-mini-tags">
                  <span className="bestseller-ribbon">
                    <Award size={11} /> #{i + 1} Best Seller
                  </span>
                  <span className="deal-ltd" style={{ color: "#475569" }}>
                    {b.brand}
                  </span>
                </div>
                <p className="deal-mini-title">{b.title}</p>
                <div className="deal-mini-price">
                  <strong>₹{formatINR(b.price)}</strong>
                  <span>{formatINR(b.reviewsCount)} reviews</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Faceted Sidebar + Product Catalog */}
      <section id="catalog-section" className="catalog-layout">
        <button
          type="button"
          className="mobile-filter-toggle"
          onClick={() => setMobileFiltersOpen((v) => !v)}
        >
          <SlidersHorizontal size={16} />
          <span>{mobileFiltersOpen ? "Hide Filters" : "Filter by Department, Brand & Price"}</span>
        </button>

        <aside className={mobileFiltersOpen ? "filter-sidebar mobile-open" : "filter-sidebar"}>
          <div className="filter-head">
            <h3>
              <SlidersHorizontal size={16} /> Filters
            </h3>
            {hasActiveFilters && (
              <button className="link-btn" onClick={clearAllFilters}>
                Clear all
              </button>
            )}
          </div>

          <div className="filter-group">
            <h4>Department (20)</h4>
            <div className="filter-scroll-box">
              <label className="filter-opt">
                <input
                  type="radio"
                  name="cat"
                  checked={category === "All"}
                  onChange={() => {
                    setCategory("All");
                    setBrand("All");
                  }}
                />
                <span>All Departments</span>
              </label>
              {ALL_CATEGORIES.map((c) => (
                <label key={c} className="filter-opt">
                  <input
                    type="radio"
                    name="cat"
                    checked={category === c}
                    onChange={() => {
                      setCategory(c);
                      setBrand("All");
                    }}
                  />
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </div>

          {brandsMeta.length > 0 && (
            <div className="filter-group">
              <h4>Company / Brand</h4>
              <div className="filter-scroll-box">
                <label className="filter-opt">
                  <input
                    type="radio"
                    name="brand"
                    checked={brand === "All"}
                    onChange={() => setBrand("All")}
                  />
                  <span>All Brands</span>
                </label>
                {brandsMeta.slice(0, 18).map((b) => (
                  <label key={b.name} className="filter-opt">
                    <input
                      type="radio"
                      name="brand"
                      checked={brand === b.name}
                      onChange={() => setBrand(b.name)}
                    />
                    <span>
                      {b.name} <small className="brand-cnt">({b.count})</small>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="filter-group">
            <h4>Price</h4>
            {PRICE_RANGES.map((r) => (
              <label key={r.id} className="filter-opt">
                <input
                  type="radio"
                  name="price"
                  checked={priceRange === r.id}
                  onChange={() => setPriceRange(r.id)}
                />
                <span>{r.label}</span>
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h4>Customer Review</h4>
            {[
              { val: 0, label: "All Ratings" },
              { val: 4.5, label: "4.5★ & Up" },
              { val: 4, label: "4.0★ & Up" },
            ].map((rt) => (
              <label key={rt.val} className="filter-opt">
                <input
                  type="radio"
                  name="rating"
                  checked={minRating === rt.val}
                  onChange={() => setMinRating(rt.val)}
                />
                <span>{rt.label}</span>
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h4>Delivery &amp; Offers</h4>
            <label className="filter-opt">
              <input
                type="checkbox"
                checked={primeOnly}
                onChange={(e) => setPrimeOnly(e.target.checked)}
              />
              <span>Prime FREE Delivery</span>
            </label>
            <label className="filter-opt">
              <input
                type="checkbox"
                checked={dealsOnly}
                onChange={(e) => setDealsOnly(e.target.checked)}
              />
              <span>Today&apos;s Deals (25%+ off)</span>
            </label>
          </div>
        </aside>

        <div className="catalog-main">
          <div className="catalog-toolbar">
            <div>
              <h2>
                {dealsOnly
                  ? "Today's Deals"
                  : category === "All"
                    ? "All Products"
                    : category}
                {brand !== "All" ? ` • ${brand}` : ""}
                {searchQuery ? ` for "${searchQuery}"` : ""}
              </h2>
              <span className="result-count">{products.length} results</span>
            </div>

            <label className="sort-label">
              Sort by:
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured / Relevance</option>
                <option value="bestseller">Best Sellers &amp; Trending</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Avg. Customer Review</option>
                <option value="discount">Biggest Discount</option>
              </select>
            </label>
          </div>

          {hasActiveFilters && (
            <div className="active-filters-row">
              {category !== "All" && (
                <button className="active-chip" onClick={() => setCategory("All")}>
                  {category} <X size={12} />
                </button>
              )}
              {brand !== "All" && (
                <button className="active-chip" onClick={() => setBrand("All")}>
                  Brand: {brand} <X size={12} />
                </button>
              )}
              {searchQuery && (
                <button className="active-chip" onClick={() => setSearchQuery("")}>
                  &ldquo;{searchQuery}&rdquo; <X size={12} />
                </button>
              )}
              {dealsOnly && (
                <button className="active-chip" onClick={() => setDealsOnly(false)}>
                  Today&apos;s Deals <X size={12} />
                </button>
              )}
            </div>
          )}

          {error && <div className="error-banner">{error}</div>}

          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : products.length === 0 ? (
            <div className="empty-box empty-search-box">
              <SearchX size={42} color="#64748b" />
              <h3>No products match your search or filters</h3>
              <p>Try searching for popular items or reset filters to explore all 20 categories.</p>
              <div className="empty-suggestions-row">
                {["iphone", "fridge", "cover", "dry fruits", "watch"].map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="pay-chip"
                    onClick={() => {
                      clearAllFilters();
                      setSearchQuery(term);
                    }}
                  >
                    Try &ldquo;{term}&rdquo;
                  </button>
                ))}
              </div>
              <button className="btn-amazon-primary" onClick={clearAllFilters}>
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((prod, idx) => (
                <ProductCard key={prod._id} product={prod} index={idx} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recommended / Recently Viewed Products Section */}
      {(recentlyViewed.length > 0 || recommended.length > 0) && (
        <section className="strip-panel" style={{ marginTop: 22 }}>
          <div className="strip-header">
            <h2>
              <Sparkles size={19} color="#f59e0b" />{" "}
              {recentlyViewed.length > 0
                ? "Inspired by Your Recently Viewed Items"
                : "Recommended Top-Rated Picks"}
            </h2>
            <button
              className="bento-link"
              onClick={() => {
                clearAllFilters();
                setSort("rating");
                document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Explore top rated
            </button>
          </div>
          <div className="deals-scroll">
            {(recentlyViewed.length > 0 ? recentlyViewed : recommended).map((rec) => (
              <Link key={rec._id} to={`/product/${rec._id}`} className="deal-mini-card">
                <img src={rec.image} alt={rec.title} />
                <div className="deal-mini-tags">
                  <span className="rec-rating-pill">{rec.rating}★</span>
                  <span className="deal-ltd" style={{ color: "#475569" }}>
                    {rec.brand}
                  </span>
                </div>
                <p className="deal-mini-title">{rec.title}</p>
                <div className="deal-mini-price">
                  <strong>₹{formatINR(rec.price)}</strong>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
