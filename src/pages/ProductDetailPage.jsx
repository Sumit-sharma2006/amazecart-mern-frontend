import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  ShieldCheck,
  Truck,
  Heart,
  BadgePercent,
  ZoomIn,
  MapPin,
  Award,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { apiRequest } from "../api/client";
import { useStore } from "../context/StoreContext";
import ProductCard, { formatINR } from "../components/ProductCard";
import { ProductDetailSkeleton } from "../components/Skeletons";

const GALLERY_VIEWS = [
  { id: "front", label: "Front Studio", scale: 1, bg: "#ffffff" },
  { id: "zoom", label: "Close-Up", scale: 1.24, bg: "#f8fafc" },
  { id: "pack", label: "Box View", scale: 0.9, bg: "#eef2ff" },
];

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    addToCart,
    getCartItemQty,
    toggleWishlist,
    isWishlisted,
    setCategory,
    trackRecentlyViewed,
    deliveryLocation,
    setDeliveryLocation,
    showToast,
  } = useStore();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeView, setActiveView] = useState("front");
  const [isZooming, setIsZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [pinInput, setPinInput] = useState(deliveryLocation?.pincode || "203201");
  const [pinChecked, setPinChecked] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setLoading(true);
    setActiveView("front");
    setIsZooming(false);
    apiRequest(`/products/${id}`)
      .then((data) => {
        setProduct(data);
        trackRecentlyViewed(data);
        setError("");
        return apiRequest(`/products?category=${encodeURIComponent(data.category)}`);
      })
      .then((list) => {
        setRelated(Array.isArray(list) ? list.filter((p) => p._id !== id).slice(0, 4) : []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <ProductDetailSkeleton />;
  if (error || !product) {
    return (
      <div className="page-container empty-box page-enter">
        <p className="form-error">{error || "Product not found"}</p>
        <Link to="/" className="btn-amazon-primary">Back to Home</Link>
      </div>
    );
  }

  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const saved = isWishlisted(product._id);
  const inCartQty = getCartItemQty(product._id);
  const currentView = GALLERY_VIEWS.find((v) => v.id === activeView) || GALLERY_VIEWS[0];

  const handleBuyNow = () => {
    addToCart(product, qty, { selectOnly: true, replaceQty: true });
    navigate("/checkout");
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pinInput)) {
      showToast("Enter a valid 6-digit Indian pincode", "info");
      return;
    }
    setDeliveryLocation({
      city: deliveryLocation?.city || "India",
      pincode: pinInput,
    });
    setPinChecked(true);
    showToast(`Delivery confirmed to pincode ${pinInput}`);
  };

  return (
    <div className="page-container page-enter">
      <div className="breadcrumb-row">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} /> Back to results
        </Link>
        <span>/</span>
        <button
          className="link-btn"
          onClick={() => {
            setCategory(product.category);
            navigate("/");
          }}
        >
          {product.category}
        </button>
        <span>/</span>
        <span style={{ color: "#0f1111", fontWeight: 600 }}>{product.brand}</span>
      </div>

      <div className="detail-grid">
        {/* Interactive Product Gallery + Mouse-Follow Optical Zoom */}
        <div className="detail-gallery-col">
          <div className="detail-thumbs" role="tablist" aria-label="Product gallery views">
            {GALLERY_VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                className={activeView === v.id ? "detail-thumb active" : "detail-thumb"}
                onClick={() => setActiveView(v.id)}
                title={v.label}
              >
                <img
                  src={product.image}
                  alt={v.label}
                  style={{ transform: `scale(${v.scale})` }}
                />
              </button>
            ))}
          </div>

          <div
            className="detail-image-box"
            style={{ background: currentView.bg }}
            onMouseEnter={() => setIsZooming(true)}
            onMouseLeave={() => setIsZooming(false)}
            onMouseMove={handleMouseMove}
            onClick={() => setIsZooming((z) => !z)}
          >
            <img
              src={product.image}
              alt={product.title}
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: isZooming
                  ? `scale(${currentView.scale * 1.75})`
                  : `scale(${currentView.scale})`,
              }}
            />
            <span className="zoom-hint-pill">
              <ZoomIn size={13} /> {isZooming ? "Zoomed (Click to exit)" : "Hover or Tap to Zoom"}
            </span>
          </div>
        </div>

        {/* Center Info & Specs */}
        <div className="detail-info">
          <div className="detail-badges-row">
            <span className="prod-brand">Visit the {product.brand} Store</span>
            {product.rating >= 4.6 && (
              <span className="amz-choice-pill">
                <Award size={12} /> AmazeCart&apos;s Choice
              </span>
            )}
          </div>

          <h1>{product.title}</h1>

          <div className="prod-rating">
            <span className="stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill={i < Math.round(product.rating) ? "#ffa41c" : "none"}
                  stroke="#ffa41c"
                />
              ))}
            </span>
            <span className="rating-num">{product.rating} out of 5</span>
            <span className="reviews">{formatINR(product.reviewsCount)} global ratings</span>
          </div>

          {/* Compact Rating Breakdown */}
          <div className="rating-bars-mini">
            {[
              { star: "5 star", pct: 74 },
              { star: "4 star", pct: 18 },
              { star: "3 star", pct: 5 },
            ].map((b) => (
              <div key={b.star} className="rbar-row">
                <span>{b.star}</span>
                <div className="rbar-track">
                  <div className="rbar-fill" style={{ width: `${b.pct}%` }} />
                </div>
                <span>{b.pct}%</span>
              </div>
            ))}
          </div>

          <hr />

          <div className="detail-price-box">
            {discount > 0 && <span className="discount-pct">-{discount}%</span>}
            <span className="currency">₹</span>
            <span className="price-lg">{formatINR(product.price)}</span>
          </div>
          <p className="mrp">
            M.R.P.: ₹{formatINR(product.mrp)} (Inclusive of all taxes)
          </p>

          <div className="offer-callout">
            <BadgePercent size={17} color="#c7511f" />
            <span>
              <strong>Bank &amp; UPI Offer:</strong> Instant 10% savings up to ₹1,500 on UPI &amp; Cards + No-Cost EMI available.
            </span>
          </div>

          <div className="detail-assurance-row">
            <div>
              <RotateCcw size={18} color="#0284c7" />
              <span>7 Days Replacement</span>
            </div>
            <div>
              <Truck size={18} color="#059669" />
              <span>Free Delivery</span>
            </div>
            <div>
              <ShieldCheck size={18} color="#4f46e5" />
              <span>Brand Warranty</span>
            </div>
          </div>

          <p className="detail-desc">{product.description}</p>

          <h3>About this item</h3>
          <ul className="highlights-list">
            {product.highlights?.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>

        {/* Right Buy Box */}
        <aside className="buy-box">
          <div className="price-lg">₹{formatINR(product.price)}</div>
          <p className="delivery-ok">
            <Truck size={15} /> FREE Delivery{" "}
            <strong>{product.price >= 499 ? "by Tomorrow, 9 PM" : "above ₹499"}</strong>
          </p>

          <form className="pin-check-form" onSubmit={handleCheckPincode}>
            <MapPin size={14} color="#0284c7" />
            <input
              type="text"
              maxLength={6}
              value={pinInput}
              onChange={(e) => {
                setPinChecked(false);
                setPinInput(e.target.value.replace(/\D/g, ""));
              }}
              aria-label="Delivery pincode"
            />
            <button type="submit" className="link-btn">Check</button>
          </form>
          {pinChecked && (
            <p className="pin-ok-text">
              <CheckCircle2 size={13} /> Deliverable to {pinInput}
            </p>
          )}

          <p className="stock-ok">In Stock ({product.stock} available)</p>
          <p className="seller-line">
            Sold by <strong>{product.brand} Official</strong> &amp; Fulfilled by AmazeCart
          </p>

          <label className="qty-label">
            Quantity:
            <select value={qty} onChange={(e) => setQty(Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>

          <button
            className="btn-amazon-primary full btn-glow"
            onClick={() => addToCart(product, qty)}
          >
            Add to Cart
          </button>
          <button className="btn-amazon-orange full btn-glow" onClick={handleBuyNow}>
            Buy Now ({qty} item{qty > 1 ? "s" : ""})
          </button>
          {inCartQty > 0 && (
            <Link to="/cart" className="btn-amazon-secondary full" style={{ textAlign: "center" }}>
              In Cart ({inCartQty}) &mdash; View Basket
            </Link>
          )}
          <button
            className="btn-amazon-secondary full"
            onClick={() => toggleWishlist(product)}
          >
            <Heart size={15} fill={saved ? "#dc2626" : "none"} color={saved ? "#dc2626" : "#0f1111"} />
            {saved ? "Saved in Wishlist" : "Add to Wishlist"}
          </button>

          <div className="secure-note">
            <ShieldCheck size={15} />
            <span>Secure OTP, Password &amp; JWT Checkout</span>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section style={{ marginTop: 28 }}>
          <h2 style={{ marginBottom: 14 }}>More in {product.category}</h2>
          <div className="products-grid">
            {related.map((item, idx) => (
              <ProductCard key={item._id} product={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
