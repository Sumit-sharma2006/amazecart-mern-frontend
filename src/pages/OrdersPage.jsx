import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PackageCheck, Lock } from "lucide-react";
import { apiRequest } from "../api/client";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../components/ProductCard";
import { OrdersSkeleton } from "../components/Skeletons";

export default function OrdersPage() {
  const { token, setOtpOpen } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    apiRequest("/orders", { token })
      .then((list) => setOrders(Array.isArray(list) ? list : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  if (!token) {
    return (
      <div className="page-container empty-box page-enter">
        <Lock size={40} color="#0f4c5c" />
        <h2>Sign in to view Your Orders</h2>
        <p>Use Email, Password, or Mobile OTP to access your order history.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <Link to="/login" className="btn-amazon-primary">Sign in to AmazeCart</Link>
          <button className="btn-amazon-secondary" onClick={() => setOtpOpen(true)}>
            Quick Sign-In Popup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container page-enter">
      <h1>Your Orders</h1>
      {loading ? (
        <OrdersSkeleton count={2} />
      ) : orders.length === 0 ? (
        <div className="empty-box">
          <p>You haven't placed any orders yet.</p>
          <Link to="/" className="btn-amazon-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((ord, idx) => (
            <div
              key={ord._id}
              className="order-card stagger-card"
              style={{ "--stagger": idx }}
            >
              <div className="order-header">
                <div>
                  <span>ORDER PLACED</span>
                  <strong>{new Date(ord.createdAt).toLocaleDateString("en-IN")}</strong>
                </div>
                <div>
                  <span>TOTAL</span>
                  <strong>₹{formatINR(ord.totalAmount)}</strong>
                </div>
                <div>
                  <span>SHIP TO</span>
                  <strong>{ord.shippingAddress.fullName}</strong>
                </div>
                <div>
                  <span>ORDER # {ord.orderNumber}</span>
                  <span className="status-pill">
                    <PackageCheck size={14} /> {ord.status} ({ord.paymentMethod}
                    {ord.paymentDetails ? ` • ${ord.paymentDetails}` : ""})
                  </span>
                </div>
              </div>

              <div className="order-items">
                {ord.items.map((item, idx) => (
                  <div key={idx} className="order-item-row">
                    <img src={item.image} alt={item.title} />
                    <div>
                      <Link to={`/product/${item.productId}`} className="cart-item-title">
                        {item.title}
                      </Link>
                      <p>Qty: {item.qty} &bull; ₹{formatINR(item.price)} each</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
