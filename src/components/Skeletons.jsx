export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="products-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton-card">
          <div className="skeleton-box sk-img" />
          <div className="skeleton-box sk-line sm" />
          <div className="skeleton-box sk-line lg" />
          <div className="skeleton-box sk-line md" />
          <div className="skeleton-box sk-btn" />
        </div>
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="page-container" aria-busy="true" aria-label="Loading product details">
      <div className="detail-grid">
        <div className="skeleton-box" style={{ height: 340, borderRadius: 14 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="skeleton-box sk-line sm" />
          <div className="skeleton-box sk-line lg" />
          <div className="skeleton-box sk-line lg" />
          <div className="skeleton-box sk-line md" />
          <div className="skeleton-box" style={{ height: 110, borderRadius: 10 }} />
        </div>
        <div className="skeleton-box" style={{ height: 280, borderRadius: 12 }} />
      </div>
    </div>
  );
}

export function OrdersSkeleton({ count = 2 }) {
  return (
    <div className="orders-list" aria-busy="true" aria-label="Loading orders">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="order-card" style={{ padding: 20 }}>
          <div className="skeleton-box sk-line lg" />
          <div className="skeleton-box" style={{ height: 74, borderRadius: 10, marginTop: 12 }} />
        </div>
      ))}
    </div>
  );
}
