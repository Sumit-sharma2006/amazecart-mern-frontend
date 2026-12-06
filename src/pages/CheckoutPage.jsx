import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Lock,
  Smartphone,
  CreditCard,
  Landmark,
  Banknote,
  CheckCircle2,
  Truck,
  Sparkles,
  PackageCheck,
} from "lucide-react";
import { apiRequest } from "../api/client";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../components/ProductCard";

const UPI_APPS = ["GPay", "PhonePe", "Paytm", "BHIM"];
const BANKS = ["SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra"];

export default function CheckoutPage() {
  const {
    user,
    token,
    cart,
    selectedItems,
    selectedCount,
    selectedSubtotal,
    setOtpOpen,
    clearPurchasedItems,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.name || "");
  const [line1, setLine1] = useState(user?.address?.line1 || "");
  const [city, setCity] = useState(user?.address?.city || "Greater Noida");
  const [pincode, setPincode] = useState(user?.address?.pincode || "203201");

  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [upiApp, setUpiApp] = useState("GPay");
  const [upiId, setUpiId] = useState("sumit@okaxis");
  const [upiVerified, setUpiVerified] = useState(false);

  const [cardNum, setCardNum] = useState("4532 8910 3456 8821");
  const [cardName, setCardName] = useState(user?.name || "SUMIT SHARMA");
  const [cardExpiry, setCardExpiry] = useState("08/29");
  const [cardCvv, setCardCvv] = useState("428");

  const [selectedBank, setSelectedBank] = useState("HDFC Bank");

  const [loading, setLoading] = useState(false);
  const [processingMsg, setProcessingMsg] = useState("");
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (!user) return;
    if (user.name && !fullName) setFullName(user.name);
    if (user.address?.line1 && !line1) setLine1(user.address.line1);
    if (user.address?.city) setCity(user.address.city);
    if (user.address?.pincode) setPincode(user.address.pincode);
  }, [user]);

  // Purchase Celebration Screen (post-order)
  if (confirmedOrder) {
    return (
      <div className="page-container page-enter">
        <div className="purchase-success-card">
          <div className="order-confirm-badge">
            <CheckCircle2 size={44} />
          </div>

          <span className="verified-pill">
            <Sparkles size={14} /> Order Confirmed &amp; Verified
          </span>
          <h1>Thank you! Your purchase is complete.</h1>
          <p className="otp-desc">
            Order <strong>#{confirmedOrder.orderNumber}</strong> has been placed
            and will arrive by <strong>Tomorrow, 9:00 PM</strong>.
          </p>

          <div className="receipt-meta-grid">
            <div>
              <span>SHIP TO</span>
              <strong>{confirmedOrder.shippingAddress.fullName}</strong>
              <small>
                {confirmedOrder.shippingAddress.line1},{" "}
                {confirmedOrder.shippingAddress.city} -{" "}
                {confirmedOrder.shippingAddress.pincode}
              </small>
            </div>
            <div>
              <span>PAYMENT METHOD</span>
              <strong>{confirmedOrder.paymentMethod}</strong>
              {confirmedOrder.paymentDetails && (
                <small>{confirmedOrder.paymentDetails}</small>
              )}
            </div>
            <div>
              <span>AMOUNT PAID / DUE</span>
              <strong style={{ color: "#059669", fontSize: 18 }}>
                ₹{formatINR(confirmedOrder.totalAmount)}
              </strong>
              <small>
                Delivery:{" "}
                {confirmedOrder.deliveryFee === 0
                  ? "FREE"
                  : `₹${confirmedOrder.deliveryFee}`}
              </small>
            </div>
          </div>

          <div className="receipt-items-list">
            {confirmedOrder.items.map((it, i) => (
              <div key={i} className="receipt-item-row">
                <img src={it.image} alt={it.title} />
                <div>
                  <strong>{it.title}</strong>
                  <span>
                    Qty: {it.qty} &bull; ₹{formatINR(it.price)} each
                  </span>
                </div>
                <strong>₹{formatINR(it.price * it.qty)}</strong>
              </div>
            ))}
          </div>

          <div className="receipt-actions">
            <Link to="/orders" className="btn-amazon-primary btn-glow">
              <PackageCheck size={17} /> Track Your Orders
            </Link>
            <Link to="/" className="btn-amazon-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="page-container empty-box page-enter">
        <h2>No items in your Cart</h2>
        <p>Select products from All 10 Categories to add and purchase.</p>
        <button className="btn-amazon-primary btn-glow" onClick={() => navigate("/")}>
          Browse Products
        </button>
      </div>
    );
  }

  if (selectedItems.length === 0) {
    return (
      <div className="page-container empty-box page-enter">
        <h2>No items selected for checkout</h2>
        <p>You have {cart.length} item(s) waiting in your Cart. Check at least 1 item to purchase.</p>
        <Link to="/cart" className="btn-amazon-primary btn-glow">
          Select Items in Cart
        </Link>
      </div>
    );
  }

  const deliveryFee = selectedSubtotal >= 499 ? 0 : 49;
  const total = selectedSubtotal + deliveryFee;

  const formatCardInput = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  const buildPaymentDetails = () => {
    if (paymentMethod === "UPI") {
      return `${upiApp} • ${upiId.trim() || "instant@upi"}`;
    }
    if (paymentMethod === "CARD") {
      const digits = cardNum.replace(/\D/g, "");
      const last4 = digits.slice(-4) || "0000";
      return `Card ending •••• ${last4}`;
    }
    if (paymentMethod === "NETBANKING") {
      return `${selectedBank} NetBanking`;
    }
    return "Pay at Doorstep (Cash / UPI QR)";
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!token) {
      setOtpOpen(true);
      return;
    }

    if (paymentMethod === "UPI" && !upiId.includes("@")) {
      setError("Please enter a valid UPI ID (example: sumit@okaxis)");
      return;
    }
    if (paymentMethod === "CARD") {
      const digits = cardNum.replace(/\D/g, "");
      if (digits.length < 12 || cardCvv.length < 3) {
        setError("Please enter valid card digits and 3-digit CVV");
        return;
      }
    }

    setError("");
    setLoading(true);
    setProcessingMsg(
      paymentMethod === "COD"
        ? "Confirming doorstep order..."
        : `Authorizing ${paymentMethod} payment securely...`
    );

    try {
      const purchasedIds = selectedItems.map((i) => i._id);
      const data = await apiRequest("/orders", {
        method: "POST",
        token,
        body: {
          items: selectedItems.map((i) => ({ productId: i._id, qty: i.qty })),
          shippingAddress: {
            fullName: fullName || user?.name || "Customer",
            phone: user?.phone || "",
            line1,
            city,
            pincode,
          },
          paymentMethod,
          paymentDetails: buildPaymentDetails(),
        },
      });
      clearPurchasedItems(purchasedIds);
      showToast("Purchase complete! Order confirmed.");
      setConfirmedOrder(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setProcessingMsg("");
    }
  };

  const cleanCardDigits = cardNum.replace(/\D/g, "");
  const cardLast4 = cleanCardDigits.slice(-4) || "8821";

  return (
    <div className="page-container page-enter">
      {/* 3-Step Checkout Progress Bar */}
      <div className="checkout-stepper">
        <div className="cstep done">
          <span>1</span> Select Items ({selectedCount})
        </div>
        <div className="cstep-line active" />
        <div className="cstep active">
          <span>2</span> Address &amp; Payment
        </div>
        <div className="cstep-line" />
        <div className="cstep">
          <span>3</span> Complete Purchase
        </div>
      </div>

      <div className="checkout-grid">
        <div className="checkout-main">
          <h1>Checkout &amp; Payment</h1>

          {!token ? (
            <div className="otp-gate-card">
              <Lock size={26} color="#b45309" />
              <div>
                <h3>Step 1: Verify Mobile Number with OTP</h3>
                <p>
                  Sign in with your mobile OTP to confirm delivery address and
                  complete your purchase.
                </p>
              </div>
              <button
                type="button"
                className="btn-amazon-primary btn-glow"
                onClick={() => setOtpOpen(true)}
              >
                Sign in with Mobile OTP
              </button>
            </div>
          ) : (
            <div className="verified-user-banner">
              <ShieldCheck size={18} />
              <span>
                Verified Account: <strong>{user?.name}</strong> ({user?.phone})
              </span>
            </div>
          )}

          {/* Selected Items Preview */}
          <div className="checkout-items-preview">
            <div className="preview-head">
              <h3>Selected Items ({selectedCount})</h3>
              <Link to="/cart" className="link-btn">
                Modify selection
              </Link>
            </div>
            <div className="preview-chips">
              {selectedItems.map((it) => (
                <div key={it._id} className="preview-chip">
                  <img src={it.image} alt={it.title} />
                  <div>
                    <span>{it.title}</span>
                    <strong>
                      Qty {it.qty} &bull; ₹{formatINR(it.price * it.qty)}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form id="checkoutForm" className="checkout-form" onSubmit={handlePlaceOrder}>
            <h3>1. Delivery Address</h3>
            <label>Full Name</label>
            <input
              type="text"
              required
              placeholder="Sumit"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />

            <label>Flat / House No., Building, Street</label>
            <input
              type="text"
              required
              placeholder="Plot 2, Sector 17-A, Yamuna Expressway"
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
            />

            <div className="two-col">
              <div>
                <label>City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div>
                <label>6-Digit Pincode</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                />
              </div>
            </div>

            <h3 style={{ marginTop: 20 }}>2. Select Payment Method</h3>
            <div className="payment-options">
              {/* UPI */}
              <div className={`pay-accordion ${paymentMethod === "UPI" ? "active" : ""}`}>
                <label className="pay-option-head">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "UPI"}
                    onChange={() => {
                      setPaymentMethod("UPI");
                      setError("");
                    }}
                  />
                  <Smartphone size={18} color="#0284c7" />
                  <div>
                    <strong>UPI Apps (Instant Pay)</strong>
                    <small>GPay, PhonePe, Paytm, BHIM UPI</small>
                  </div>
                </label>

                {paymentMethod === "UPI" && (
                  <div className="pay-subpanel">
                    <div className="chip-row">
                      {UPI_APPS.map((app) => (
                        <button
                          key={app}
                          type="button"
                          className={upiApp === app ? "pay-chip active" : "pay-chip"}
                          onClick={() => setUpiApp(app)}
                        >
                          {app}
                        </button>
                      ))}
                    </div>
                    <div className="upi-verify-row">
                      <input
                        type="text"
                        placeholder="e.g. sumit@okaxis"
                        value={upiId}
                        onChange={(e) => {
                          setUpiId(e.target.value);
                          setUpiVerified(false);
                        }}
                      />
                      <button
                        type="button"
                        className="btn-amazon-secondary"
                        onClick={() => {
                          if (upiId.includes("@")) {
                            setUpiVerified(true);
                            showToast(`Verified ${upiApp} UPI ID`);
                          } else {
                            setError("UPI ID must include @ (e.g. sumit@okaxis)");
                          }
                        }}
                      >
                        {upiVerified ? "Verified" : "Verify ID"}
                      </button>
                    </div>
                    {upiVerified && (
                      <span className="upi-ok">
                        <CheckCircle2 size={14} /> {upiApp} handle ready for instant ₹
                        {formatINR(total)} pay
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* CARD */}
              <div className={`pay-accordion ${paymentMethod === "CARD" ? "active" : ""}`}>
                <label className="pay-option-head">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "CARD"}
                    onChange={() => {
                      setPaymentMethod("CARD");
                      setError("");
                    }}
                  />
                  <CreditCard size={18} color="#7c3aed" />
                  <div>
                    <strong>Credit or Debit Card</strong>
                    <small>Visa, Mastercard, RuPay + Bank Offers</small>
                  </div>
                </label>

                {paymentMethod === "CARD" && (
                  <div className="pay-subpanel">
                    <div className="virtual-card">
                      <div className="vc-top">
                        <span className="vc-chip" />
                        <span className="vc-brand">VISA / RuPay</span>
                      </div>
                      <div className="vc-num">
                        •••• •••• •••• {cardLast4}
                      </div>
                      <div className="vc-bottom">
                        <span>{cardName || "CARDHOLDER"}</span>
                        <span>EXP {cardExpiry || "08/29"}</span>
                      </div>
                    </div>

                    <div className="card-inputs-grid">
                      <div style={{ gridColumn: "1 / -1" }}>
                        <label>Card Number</label>
                        <input
                          type="text"
                          value={cardNum}
                          maxLength={19}
                          onChange={(e) => setCardNum(formatCardInput(e.target.value))}
                        />
                      </div>
                      <div>
                        <label>Name on Card</label>
                        <input
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value.toUpperCase())}
                        />
                      </div>
                      <div className="two-col">
                        <div>
                          <label>Expiry</label>
                          <input
                            type="text"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                          />
                        </div>
                        <div>
                          <label>CVV</label>
                          <input
                            type="password"
                            maxLength={3}
                            value={cardCvv}
                            onChange={(e) =>
                              setCardCvv(e.target.value.replace(/\D/g, ""))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* NETBANKING */}
              <div
                className={`pay-accordion ${paymentMethod === "NETBANKING" ? "active" : ""}`}
              >
                <label className="pay-option-head">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "NETBANKING"}
                    onChange={() => {
                      setPaymentMethod("NETBANKING");
                      setError("");
                    }}
                  />
                  <Landmark size={18} color="#0f766e" />
                  <div>
                    <strong>Net Banking</strong>
                    <small>All major Indian banks supported</small>
                  </div>
                </label>

                {paymentMethod === "NETBANKING" && (
                  <div className="pay-subpanel">
                    <div className="chip-row">
                      {BANKS.map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          className={selectedBank === bank ? "pay-chip active" : "pay-chip"}
                          onClick={() => setSelectedBank(bank)}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* COD */}
              <div className={`pay-accordion ${paymentMethod === "COD" ? "active" : ""}`}>
                <label className="pay-option-head">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "COD"}
                    onChange={() => {
                      setPaymentMethod("COD");
                      setError("");
                    }}
                  />
                  <Banknote size={18} color="#15803d" />
                  <div>
                    <strong>Cash on Delivery / Pay on Delivery</strong>
                    <small>Cash, UPI QR, or Card accepted at doorstep</small>
                  </div>
                </label>
              </div>
            </div>

            {error && <p className="form-error" style={{ marginTop: 12 }}>{error}</p>}
          </form>
        </div>

        <aside className="cart-summary-panel">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Selected Items ({selectedCount}):</span>
            <span>₹{formatINR(selectedSubtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery:</span>
            <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
          </div>
          <div className="summary-row">
            <span>Payment Mode:</span>
            <strong>{paymentMethod}</strong>
          </div>
          <hr />
          <div className="summary-row total-row">
            <strong>Order Total:</strong>
            <strong>₹{formatINR(total)}</strong>
          </div>

          <button
            type="submit"
            form="checkoutForm"
            className="btn-amazon-orange full btn-glow"
            disabled={loading}
          >
            {loading
              ? processingMsg || "Completing Purchase..."
              : token
                ? `Complete Purchase • ₹${formatINR(total)}`
                : "Sign in via OTP & Purchase"}
          </button>

          <p className="eta-note">
            <Truck size={15} color="#067d62" />
            <span>Guaranteed safe doorstep delivery</span>
          </p>
        </aside>
      </div>
    </div>
  );
}
