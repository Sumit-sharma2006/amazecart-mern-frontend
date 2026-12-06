import { Link, useNavigate } from "react-router-dom";
import { Star, Check, Heart, Plus, Minus, Zap, ShoppingBag } from "lucide-react";
import { useStore } from "../context/StoreContext";

export function formatINR(num) {
  return new Intl.NumberFormat("en-IN").format(num);
}

export default function ProductCard({ product, index = 0 }) {
  const {
    addToCart,
    updateCartQty,
    getCartItemQty,
    toggleWishlist,
    isWishlisted,
  } = useStore();
  const navigate = useNavigate();

  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const saved = isWishlisted(product._id);
  const qtyInCart = getCartItemQty(product._id);

  const handleQuickBuy = () => {
    addToCart(product, qtyInCart > 0 ? qtyInCart : 1, {
      selectOnly: true,
      replaceQty: true,
    });
    navigate("/checkout");
  };

  return (
    <article
      className={`prod-card stagger-card ${qtyInCart > 0 ? "in-cart-card" : ""}`}
      style={{ "--stagger": Math.min(index, 11) }}
    >
      <div className="prod-img-wrap">
        <Link to={`/product/${product._id}`}>
          <img src={product.image} alt={product.title} />
        </Link>
        {discount > 0 && <span className="deal-badge">{discount}% off</span>}
        {qtyInCart > 0 && (
          <span className="in-cart-pill">
            <ShoppingBag size={11} /> {qtyInCart} in Cart
          </span>
        )}
        <button
          className={saved ? "wish-btn active wish-pop" : "wish-btn"}
          onClick={() => toggleWishlist(product)}
          aria-label="Save to wishlist"
          title={saved ? "Remove from Wishlist" : "Save to Wishlist"}
        >
          <Heart size={16} fill={saved ? "#dc2626" : "none"} />
        </button>
      </div>

      <div className="prod-body">
        <span className="prod-brand">
          {product.brand} &bull; {product.category}
        </span>
        <Link to={`/product/${product._id}`} className="prod-title">
          {product.title}
        </Link>

        <div className="prod-rating">
          <span className="stars">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={14}
                fill={i < Math.round(product.rating) ? "#ffa41c" : "none"}
                stroke="#ffa41c"
              />
            ))}
          </span>
          <span className="rating-num">{product.rating}</span>
          <span className="reviews">({formatINR(product.reviewsCount)})</span>
        </div>

        <div className="prod-price-row">
          <span className="currency">₹</span>
          <span className="price">{formatINR(product.price)}</span>
          <span className="mrp">M.R.P.: ₹{formatINR(product.mrp)}</span>
        </div>

        {product.prime && (
          <div className="prime-badge">
            <Check size={13} strokeWidth={3} />
            <span>Prime</span>
            <small>FREE Delivery</small>
          </div>
        )}

        <div className="prod-action-row">
          {qtyInCart > 0 ? (
            <div className="card-qty-stepper">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => updateCartQty(product._id, qtyInCart - 1)}
              >
                <Minus size={14} />
              </button>
              <span>{qtyInCart}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => updateCartQty(product._id, qtyInCart + 1)}
              >
                <Plus size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-amazon-primary btn-glow prod-add-btn"
              onClick={() => addToCart(product, 1)}
            >
              Add to Cart
            </button>
          )}
          <button
            type="button"
            className="btn-amazon-orange prod-buy-btn"
            onClick={handleQuickBuy}
            title="Select item & purchase now"
          >
            <Zap size={14} /> Buy
          </button>
        </div>
      </div>
    </article>
  );
}
