import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";

export default function Footer() {
  const { setCategory, setBrand, setDealsOnly } = useStore();
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const jumpCat = (cat) => {
    setDealsOnly(false);
    setBrand("All");
    setCategory(cat);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="amz-footer">
      <button className="back-to-top" onClick={scrollToTop}>
        Back to top
      </button>

      <div className="footer-cols">
        <div>
          <h4>Mobiles &amp; Tech</h4>
          <p onClick={() => jumpCat("Mobiles")}>Smartphones (Apple, Samsung, OnePlus)</p>
          <p onClick={() => jumpCat("Mobile Covers & Cases")}>Mobile Covers &amp; Cases</p>
          <p onClick={() => jumpCat("Laptops & Tablets")}>Laptops &amp; Tablets</p>
          <p onClick={() => jumpCat("Watches")}>Titan, Casio &amp; Apple Watches</p>
        </div>
        <div>
          <h4>Appliances &amp; Home</h4>
          <p onClick={() => jumpCat("TV & Entertainment")}>TV &amp; Entertainment</p>
          <p onClick={() => jumpCat("Refrigerators")}>Refrigerators (LG, Samsung, Whirlpool)</p>
          <p onClick={() => jumpCat("Washing Machines & AC")}>Washing Machines &amp; AC</p>
          <p onClick={() => jumpCat("Kitchen Appliances")}>Kitchen Appliances</p>
        </div>
        <div>
          <h4>Daily &amp; Lifestyle</h4>
          <p onClick={() => jumpCat("Dry Fruits & Nuts")}>Dry Fruits &amp; Nuts</p>
          <p onClick={() => jumpCat("Food & Gourmet")}>Food &amp; Gourmet Items</p>
          <p onClick={() => jumpCat("Men's & Women's Fashion")}>Fashion &amp; Footwear</p>
          <p onClick={() => jumpCat("Toys & Gaming")}>Toys &amp; Gaming</p>
        </div>
        <div>
          <h4>Your Account &amp; Orders</h4>
          <p><Link to="/login">Sign in (Email, Password, OTP)</Link></p>
          <p><Link to="/account">Your Account &amp; Address</Link></p>
          <p><Link to="/wishlist">Your Wishlist</Link></p>
          <p><Link to="/orders">Track Your Orders</Link></p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="otp-brand" style={{ justifyContent: "center", marginBottom: 6 }}>
          <span className="logo-main" style={{ color: "#fff" }}>AmazeCart</span>
          <span className="logo-dot">.in</span>
        </div>
        <p>&copy; 2026 AmazeCart MERN Storefront &bull; 20 Categories Edition &bull; Built by Sumit</p>
      </div>
    </footer>
  );
}
