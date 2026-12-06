import { Routes, Route, useLocation } from "react-router-dom";
import { CheckCircle2, Info } from "lucide-react";
import { StoreProvider, useStore } from "./context/StoreContext";
import Navbar from "./components/Navbar";
import CategoryDrawer from "./components/CategoryDrawer";
import OtpModal from "./components/OtpModal";
import LocationModal from "./components/LocationModal";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import WishlistPage from "./pages/WishlistPage";
import AccountPage from "./pages/AccountPage";

function AppShell() {
  const { toast } = useStore();
  const location = useLocation();
  const isLoginPage = location.pathname === "/login";

  return (
    <div className="app-shell">
      {!isLoginPage && <Navbar />}
      <main className="main-content" key={location.pathname}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/account" element={<AccountPage />} />
        </Routes>
      </main>
      {!isLoginPage && <Footer />}
      <CategoryDrawer />
      <OtpModal />
      <LocationModal />
      {toast && (
        <div className={`toast-pill toast-${toast.type || "success"}`} role="status">
          {toast.type === "info" ? (
            <Info size={16} color="#38bdf8" />
          ) : (
            <CheckCircle2 size={16} color="#22c55e" />
          )}
          <span>{toast.message || toast}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
