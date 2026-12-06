import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const StoreContext = createContext(null);

export const ALL_CATEGORIES = [
  "Mobiles",
  "Mobile Covers & Cases",
  "Dry Fruits & Nuts",
  "Food & Gourmet",
  "TV & Entertainment",
  "Refrigerators",
  "Watches",
  "Washing Machines & AC",
  "Laptops & Tablets",
  "Audio & Headphones",
  "Cameras & Accessories",
  "Kitchen Appliances",
  "Home & Furniture",
  "Men's & Women's Fashion",
  "Bags & Luggage",
  "Beauty & Personal Care",
  "Sports & Fitness",
  "Books & Stationery",
  "Toys & Gaming",
  "Car & Motorbike",
];

function loadJson(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("amz_token") || "");
  const [user, setUser] = useState(() => loadJson("amz_user", null));
  const [cart, setCart] = useState(() => loadJson("amz_cart", []));
  const [selectedIds, setSelectedIds] = useState(() => {
    const saved = loadJson("amz_selected", null);
    if (Array.isArray(saved)) return saved;
    return loadJson("amz_cart", []).map((i) => i._id);
  });
  const [wishlist, setWishlist] = useState(() => loadJson("amz_wishlist", []));
  const [recentlyViewed, setRecentlyViewed] = useState(() =>
    loadJson("amz_recent", [])
  );
  const [deliveryLocation, setDeliveryLocation] = useState(() =>
    loadJson("amz_loc", { city: "Greater Noida", pincode: "203201" })
  );

  const [category, setCategory] = useState("All");
  const [brand, setBrand] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState("all");
  const [minRating, setMinRating] = useState(0);
  const [primeOnly, setPrimeOnly] = useState(false);
  const [dealsOnly, setDealsOnly] = useState(false);
  const [sort, setSort] = useState("featured");

  const [otpOpen, setOtpOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem("amz_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("amz_selected", JSON.stringify(selectedIds));
  }, [selectedIds]);

  useEffect(() => {
    localStorage.setItem("amz_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem("amz_recent", JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  useEffect(() => {
    localStorage.setItem("amz_loc", JSON.stringify(deliveryLocation));
  }, [deliveryLocation]);

  useEffect(() => {
    if (!token) return;
    apiRequest("/auth/me", { token })
      .then((u) => {
        setUser(u);
        localStorage.setItem("amz_user", JSON.stringify(u));
        if (u.address?.city && u.address?.pincode) {
          setDeliveryLocation({ city: u.address.city, pincode: u.address.pincode });
        }
      })
      .catch(() => {
        setToken("");
        setUser(null);
        localStorage.removeItem("amz_token");
        localStorage.removeItem("amz_user");
      });
  }, [token]);

  const showToast = (msg, type = "success") => {
    setToast({ message: msg, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev?.message === msg ? null : prev));
    }, 2800);
  };

  const loginSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("amz_token", newToken);
    localStorage.setItem("amz_user", JSON.stringify(newUser));
    setOtpOpen(false);
    showToast(`Welcome, ${newUser.name}! Signed in securely`);
  };

  const logout = () => {
    setToken("");
    setUser(null);
    localStorage.removeItem("amz_token");
    localStorage.removeItem("amz_user");
    showToast("Signed out of AmazeCart", "info");
  };

  const trackRecentlyViewed = (product) => {
    if (!product?._id) return;
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((p) => p._id !== product._id);
      return [product, ...filtered].slice(0, 8);
    });
  };

  const addToCart = (product, qty = 1, options = {}) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i._id === product._id);
      if (idx > -1) {
        const next = [...prev];
        const nextQty = options.replaceQty ? qty : next[idx].qty + qty;
        next[idx] = { ...next[idx], qty: Math.min(10, Math.max(1, nextQty)) };
        return next;
      }
      return [...prev, { ...product, qty: Math.min(10, Math.max(1, qty)) }];
    });
    setSelectedIds((prev) => {
      if (options.selectOnly) return [product._id];
      return prev.includes(product._id) ? prev : [...prev, product._id];
    });
    if (!options.silent) {
      showToast(
        options.selectOnly ? "Selected item for instant checkout" : "Added to Cart"
      );
    }
  };

  const updateCartQty = (productId, qty) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i._id !== productId));
      setSelectedIds((prev) => prev.filter((id) => id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i._id === productId ? { ...i, qty: Math.min(10, qty) } : i))
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((i) => i._id !== productId));
    setSelectedIds((prev) => prev.filter((id) => id !== productId));
    showToast("Removed from Cart", "info");
  };

  const toggleCartSelect = (productId) => {
    setSelectedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const selectAllCart = () => setSelectedIds(cart.map((i) => i._id));
  const deselectAllCart = () => setSelectedIds([]);
  const isCartSelected = (productId) => selectedIds.includes(productId);
  const getCartItemQty = (productId) =>
    cart.find((i) => i._id === productId)?.qty || 0;

  const clearPurchasedItems = (purchasedIds) => {
    const purchasedSet = new Set(purchasedIds);
    setCart((prev) => prev.filter((i) => !purchasedSet.has(i._id)));
    setSelectedIds((prev) => prev.filter((id) => !purchasedSet.has(id)));
  };

  const clearCart = () => {
    setCart([]);
    setSelectedIds([]);
  };

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((i) => i._id === product._id);
      if (exists) {
        showToast("Removed from Wishlist", "info");
        return prev.filter((i) => i._id !== product._id);
      }
      showToast("Saved to Wishlist");
      return [product, ...prev];
    });
  };

  const isWishlisted = (productId) => wishlist.some((i) => i._id === productId);

  const clearAllFilters = () => {
    setCategory("All");
    setBrand("All");
    setSearchQuery("");
    setPriceRange("all");
    setMinRating(0);
    setPrimeOnly(false);
    setDealsOnly(false);
    setSort("featured");
  };

  const selectedItems = cart.filter((i) => selectedIds.includes(i._id));
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const selectedCount = selectedItems.reduce((sum, item) => sum + item.qty, 0);
  const selectedSubtotal = selectedItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        token,
        user,
        setUser,
        cart,
        cartCount,
        cartSubtotal,
        selectedIds,
        selectedItems,
        selectedCount,
        selectedSubtotal,
        isCartSelected,
        toggleCartSelect,
        selectAllCart,
        deselectAllCart,
        getCartItemQty,
        clearPurchasedItems,
        wishlist,
        toggleWishlist,
        isWishlisted,
        recentlyViewed,
        trackRecentlyViewed,
        deliveryLocation,
        setDeliveryLocation,
        locationModalOpen,
        setLocationModalOpen,
        category,
        setCategory,
        brand,
        setBrand,
        searchQuery,
        setSearchQuery,
        priceRange,
        setPriceRange,
        minRating,
        setMinRating,
        primeOnly,
        setPrimeOnly,
        dealsOnly,
        setDealsOnly,
        sort,
        setSort,
        clearAllFilters,
        otpOpen,
        setOtpOpen,
        drawerOpen,
        setDrawerOpen,
        toast,
        showToast,
        loginSuccess,
        logout,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
