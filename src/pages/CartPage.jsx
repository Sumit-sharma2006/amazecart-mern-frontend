import { Link, useNavigate } from "react-router-dom";
import {
  Trash2,
  ShoppingBag,
  CheckSquare,
  Heart,
  ShieldCheck,
  ArrowRight,
  Plus,
  Minus,
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../components/ProductCard";

export default function CartPage() {
  const {
    cart,
    cartCount,
    selectedIds,
    selectedCount,
    selectedSubtotal,
    isCartSelected,
    toggleCartSelect,
    selectAllCart,
    deselectAllCart,
    updateCartQty,
    removeFromCart,
    toggleWishlist,
    isWishlisted,
    wishlist,
    addToCart,
  } = useStore();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="page-container empty-cart page-enter">
        <ShoppingBag size={52} color="#0f4c5c" />
        <h2>Your AmazeCart Basket is empty</h2>
        <p>
          Explore 10 departments and 40 products — select items to add &amp;
          purchase with Mobile OTP checkout.
        </p>
        <Link to="/" className="btn-amazon-primary btn-glow">
          Continue Shopping
        </Link>
      </div>
    );
  }

  const allSelected = cart.length > 0 && selectedIds.length === cart.length;
  const freePct = Math.min(100, Math.round((selectedSubtotal / 499) * 100));

  const handleSaveForLater = (item) => {
    if (!isWishlisted(item._id)) {
      toggleWishlist(item);
    }
    removeFromCart(item._id);
  };

  return (
    <div className="page-container page-enter">
      <div className="cart-layout">
        <div className="cart-items-panel">
          <div className="cart-panel-head">
            <div>
              <h1>Shopping Cart</h1>
              <button
                type="button"
                className="link-btn"
                onClick={allSelected ? deselectAllCart : selectAllCart}
              >
                {allSelected ? "Deselect all items" : "Select all items"}
              </button>
            </div>
            <div className="cart-select-counter">
              <CheckSquare size={15} />
              <span>
                {selectedCount} of {cartCount} items selected
              </span>
            </div>
          </div>

          <hr />

          {cart.map((item, idx) => {
            const checked = isCartSelected(item._id);
            return (
              <div
                key={item._id}
                className={`cart-row stagger-card ${checked ? "selected-row" : "unselected-row"}`}
                style={{ "--stagger": idx }}
              >
                <label className="cart-check-wrap" aria-label={`Select ${item.title}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCartSelect(item._id)}
                  />
                </label>

                <Link to={`/product/${item._id}`}>
                  <img src={item.image} alt={item.title} />
                </Link>

                <div className="cart-item-info">
                  <span className="prod-brand">
                    {item.brand} &bull; {item.category}
                  </span>
                  <Link to={`/product/${item._id}`} className="cart-item-title">
                    {item.title}
                  </Link>
                  <div className="cart-meta-pills">
                    <span className="stock-ok">In Stock</span>
                    {item.prime && <span className="prime-mini">Prime FREE Delivery</span>}
                  </div>
                  <div className="cart-item-controls">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item._id, item.qty - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item._id, item.qty + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => removeFromCart(item._id)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                    <button
                      type="button"
                      className="remove-btn"
                      style={{ color: "#007185" }}
                      onClick={() => handleSaveForLater(item)}
                    >
                      <Heart size={14} /> Save for later
                    </button>
                  </div>
                </div>

                <div className="cart-item-price">
                  <div>₹{formatINR(item.price * item.qty)}</div>
                  {item.qty > 1 && (
                    <small className="unit-price">
                      ₹{formatINR(item.price)} each
                    </small>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <aside className="cart-summary-panel">
          <div className="free-progress-track">
            <div className="free-progress-fill" style={{ width: `${freePct}%` }} />
          </div>
          {selectedCount === 0 ? (
            <p className="deliv-hint">
              Select at least 1 item on the left to checkout.
            </p>
          ) : selectedSubtotal >= 499 ? (
            <p className="free-deliv-msg">
              Your selected order qualifies for FREE Delivery!
            </p>
          ) : (
            <p className="deliv-hint">
              Add ₹{formatINR(499 - selectedSubtotal)} more for FREE Delivery.
            </p>
          )}

          <div className="subtotal-line">
            Subtotal ({selectedCount} {selectedCount === 1 ? "item" : "items"}):{" "}
            <strong>₹{formatINR(selectedSubtotal)}</strong>
          </div>

          {selectedCount > 0 ? (
            <button
              className="btn-amazon-primary full btn-glow"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Buy ({selectedCount} items) <ArrowRight size={16} />
            </button>
          ) : (
            <button className="btn-amazon-secondary full" onClick={selectAllCart}>
              Select All Items to Buy
            </button>
          )}

          <div className="secure-note">
            <ShieldCheck size={15} />
            <span>Supports UPI, Card, NetBanking &amp; Cash on Delivery</span>
          </div>
        </aside>
      </div>

      {wishlist.length > 0 && (
        <section className="strip-panel" style={{ marginTop: 22 }}>
          <div className="strip-header">
            <h2>Saved in Wishlist ({wishlist.length})</h2>
            <Link to="/wishlist" className="bento-link">
              View full wishlist
            </Link>
          </div>
          <div className="deals-scroll">
            {wishlist.slice(0, 6).map((w) => (
              <div key={w._id} className="deal-mini-card">
                <img src={w.image} alt={w.title} />
                <p className="deal-mini-title">{w.title}</p>
                <div className="deal-mini-price">
                  <strong>₹{formatINR(w.price)}</strong>
                </div>
                <button
                  className="btn-amazon-primary full"
                  onClick={() => {
                    addToCart(w, 1);
                  }}
                >
                  Move to Cart
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
