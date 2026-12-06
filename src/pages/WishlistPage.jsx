import { Link } from "react-router-dom";
import { Heart, Trash2 } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../components/ProductCard";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();

  if (wishlist.length === 0) {
    return (
      <div className="page-container empty-box">
        <Heart size={44} color="#cc0c39" />
        <h2>Your Wishlist is empty</h2>
        <p>Tap the heart icon on any product to save items for later.</p>
        <Link to="/" className="btn-amazon-primary">Explore All Categories</Link>
      </div>
    );
  }

  return (
    <div className="page-container page-enter">
      <h1>Your Wishlist ({wishlist.length} items)</h1>
      <div className="products-grid">
        {wishlist.map((item, idx) => (
          <article
            key={item._id}
            className="prod-card stagger-card"
            style={{ "--stagger": idx }}
          >
            <Link to={`/product/${item._id}`} className="prod-img-wrap">
              <img src={item.image} alt={item.title} />
            </Link>
            <div className="prod-body">
              <span className="prod-brand">{item.brand} &bull; {item.category}</span>
              <Link to={`/product/${item._id}`} className="prod-title">
                {item.title}
              </Link>
              <div className="prod-price-row">
                <span className="currency">₹</span>
                <span className="price">{formatINR(item.price)}</span>
              </div>
              <button
                className="btn-amazon-primary full"
                onClick={() => addToCart(item, 1)}
              >
                Move to Cart
              </button>
              <button
                className="btn-amazon-secondary full"
                onClick={() => toggleWishlist(item)}
              >
                <Trash2 size={14} /> Remove
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
