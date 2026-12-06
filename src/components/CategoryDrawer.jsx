import { useNavigate } from "react-router-dom";
import { X, UserCircle2, ChevronRight, Flame, Star } from "lucide-react";
import { ALL_CATEGORIES, useStore } from "../context/StoreContext";

export default function CategoryDrawer() {
  const {
    drawerOpen,
    setDrawerOpen,
    user,
    setCategory,
    setBrand,
    setDealsOnly,
    setSort,
    clearAllFilters,
    logout,
  } = useStore();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const goCategory = (cat) => {
    setDealsOnly(false);
    setBrand("All");
    setCategory(cat);
    setDrawerOpen(false);
    navigate("/");
    setTimeout(() => {
      document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const goDeals = () => {
    clearAllFilters();
    setDealsOnly(true);
    setSort("discount");
    setDrawerOpen(false);
    navigate("/");
    setTimeout(() => {
      document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const goTopRated = () => {
    clearAllFilters();
    setSort("rating");
    setDrawerOpen(false);
    navigate("/");
    setTimeout(() => {
      document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const goPage = (path) => {
    setDrawerOpen(false);
    navigate(path);
  };

  return (
    <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)}>
      <aside className="amz-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <UserCircle2 size={26} />
          {user ? (
            <span>Hello, {user.name}</span>
          ) : (
            <button
              className="drawer-signin-btn"
              onClick={() => goPage("/login")}
            >
              Hello, sign in
            </button>
          )}
          <button
            className="drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-scroll">
          <div className="drawer-section">
            <h4>Trending</h4>
            <button onClick={goDeals}>
              <span><Flame size={15} style={{ display: "inline", marginRight: 6 }} />Today&apos;s Deals</span>
              <ChevronRight size={16} />
            </button>
            <button onClick={goTopRated}>
              <span><Star size={15} style={{ display: "inline", marginRight: 6 }} />Best Sellers &amp; Top Rated</span>
              <ChevronRight size={16} />
            </button>
          </div>

          <hr />

          <div className="drawer-section">
            <h4>Shop All 20 Departments</h4>
            <button onClick={() => goCategory("All")}>
              <span>All Categories</span>
              <ChevronRight size={16} />
            </button>
            {ALL_CATEGORIES.map((cat) => (
              <button key={cat} onClick={() => goCategory(cat)}>
                <span>{cat}</span>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>

          <hr />

          <div className="drawer-section">
            <h4>Help &amp; Settings</h4>
            <button onClick={() => goPage("/account")}>
              <span>Your Account</span>
              <ChevronRight size={16} />
            </button>
            <button onClick={() => goPage("/orders")}>
              <span>Your Orders</span>
              <ChevronRight size={16} />
            </button>
            <button onClick={() => goPage("/wishlist")}>
              <span>Your Wishlist</span>
              <ChevronRight size={16} />
            </button>
            {user && (
              <button
                onClick={() => {
                  logout();
                  setDrawerOpen(false);
                }}
              >
                <span style={{ color: "#b12704" }}>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
