import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Package, Heart, LogOut, Lock } from "lucide-react";
import { apiRequest } from "../api/client";
import { useStore } from "../context/StoreContext";

export default function AccountPage() {
  const { user, setUser, token, setOtpOpen, logout, showToast, wishlist } = useStore();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState((user?.phone || "").replace(/^\+91/, ""));
  const [line1, setLine1] = useState(user?.address?.line1 || "");
  const [city, setCity] = useState(user?.address?.city || "");
  const [pincode, setPincode] = useState(user?.address?.pincode || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setEmail(user.email || "");
    setPhone((user.phone || "").replace(/^\+91/, ""));
    setLine1(user.address?.line1 || "");
    setCity(user.address?.city || "");
    setPincode(user.address?.pincode || "");
  }, [user]);

  if (!token || !user) {
    return (
      <div className="page-container empty-box">
        <Lock size={42} color="#0f4c5c" />
        <h2>Sign in to manage Your Account</h2>
        <p>Authenticate with Email, Password, or Mobile OTP.</p>
        <button className="btn-amazon-primary" onClick={() => setOtpOpen(true)}>
          Sign in to AmazeCart
        </button>
      </div>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await apiRequest("/auth/me", {
        method: "PUT",
        token,
        body: {
          name,
          email: email.trim() || undefined,
          phone: phone.trim() || undefined,
          address: { fullName: name, line1, city, pincode },
        },
      });
      setUser(updated);
      localStorage.setItem("amz_user", JSON.stringify(updated));
      showToast("Account profile updated");
    } catch (err) {
      showToast(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container page-enter">
      <div className="account-header">
        <div>
          <h1>Your Account</h1>
          <p className="verified-pill">
            <ShieldCheck size={16} /> Verified:{" "}
            <strong>
              {[user.phone, user.email].filter(Boolean).join(" • ")}
            </strong>
          </p>
        </div>
        <button className="btn-amazon-secondary" onClick={logout}>
          <LogOut size={15} /> Sign Out
        </button>
      </div>

      <div className="account-cards">
        <Link to="/orders" className="acc-quick-card">
          <Package size={28} color="#0f4c5c" />
          <div>
            <h3>Your Orders</h3>
            <p>Track, view, or review recent purchases</p>
          </div>
        </Link>

        <Link to="/wishlist" className="acc-quick-card">
          <Heart size={28} color="#cc0c39" />
          <div>
            <h3>Your Wishlist ({wishlist.length})</h3>
            <p>Saved items ready to add to cart</p>
          </div>
        </Link>
      </div>

      <form className="checkout-main account-form" onSubmit={handleSave}>
        <h3>Profile &amp; Default Delivery Address</h3>
        <label>Full Name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />

        <div className="two-col">
          <div>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="sumit@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label>Mobile Number (+91)</label>
            <input
              type="text"
              maxLength={10}
              placeholder="9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            />
          </div>
        </div>

        <label>Street / Sector Address</label>
        <input
          type="text"
          placeholder="Plot 2, Sector 17-A, Yamuna Expressway"
          value={line1}
          onChange={(e) => setLine1(e.target.value)}
        />

        <div className="two-col">
          <div>
            <label>City</label>
            <input
              type="text"
              placeholder="Greater Noida"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div>
            <label>Pincode</label>
            <input
              type="text"
              maxLength={6}
              placeholder="203201"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
            />
          </div>
        </div>

        <button type="submit" className="btn-amazon-primary" style={{ marginTop: 14 }} disabled={saving}>
          {saving ? "Saving..." : "Save Profile & Address"}
        </button>
      </form>
    </div>
  );
}
