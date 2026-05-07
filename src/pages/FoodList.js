import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAllFood } from "../api/api";
import { useAuth } from "../context/AuthContext";

const statusColor = (status) => {
  const map = { pending: "badge-amber", accepted: "badge-blue", picked: "badge-gray", delivered: "badge-green", expired: "badge-red" };
  return map[status] || "badge-gray";
};

const timeLeft = (expiry) => {
  const diff = new Date(expiry) - new Date();
  if (diff <= 0) return "Expired";
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hrs > 0) return `${hrs}h ${mins}m left`;
  return `${mins}m left`;
};

export default function FoodList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [foodType, setFoodType] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchFoods = async () => {
    setLoading(true);
    try {
      const res = await getAllFood({ search, foodType, page, limit: 9 });
      setFoods(res.data.foods);
      setTotalPages(res.data.totalPages);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchFoods(); }, [search, foodType, page]);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div>
            <h1 className="page-title">Available Food</h1>
            <p className="page-subtitle">Browse and request food donations from donors near you</p>
          </div>
          {user?.role === "donor" && (
            <Link to="/post-food" className="btn btn-primary">+ Post Food</Link>
          )}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
          <input
            className="form-control"
            placeholder="🔍 Search food..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            style={{ maxWidth: 280 }}
          />
          <select className="form-control" value={foodType} onChange={(e) => { setFoodType(e.target.value); setPage(1); }} style={{ maxWidth: 160 }}>
            <option value="">All Types</option>
            <option value="veg">🥦 Veg</option>
            <option value="non-veg">🍗 Non-Veg</option>
            <option value="both">🍱 Both</option>
          </select>
        </div>

        {loading ? (
          <div className="loading-screen"><div className="spinner"></div></div>
        ) : foods.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🍽️</div>
            <h3>No food available right now</h3>
            <p>Check back later or adjust your filters</p>
          </div>
        ) : (
          <>
            <div className="grid-3">
              {foods.map((food) => (
                <div key={food._id} className="food-card" onClick={() => navigate(`/food/${food._id}`)}>
                  <div style={{ background: "linear-gradient(135deg, #e8f7ef, #dcfce7)", height: 80, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem" }}>
                    {food.foodType === "veg" ? "🥗" : food.foodType === "non-veg" ? "🍗" : "🍱"}
                  </div>
                  <div className="food-card-body">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                      <h3 className="food-card-title">{food.title}</h3>
                      <span className={`badge ${statusColor(food.status)}`}>{food.status}</span>
                    </div>
                    <div className="food-card-meta">
                      <span>📦 {food.quantity} {food.quantityUnit}</span>
                      <span>📍 {food.location}</span>
                    </div>
                    <div style={{ fontSize: "0.82rem", color: new Date(food.expiryTime) - new Date() < 7200000 ? "#ef4444" : "#6b7280" }}>
                      ⏰ {timeLeft(food.expiryTime)}
                    </div>
                    {food.aiSuggestion && (
                      <div className="ai-suggestion" style={{ fontSize: "0.78rem", marginTop: 10 }}>
                        🤖 {food.aiSuggestion}
                      </div>
                    )}
                  </div>
                  <div className="food-card-footer">
                    <span style={{ fontSize: "0.82rem", color: "#6b7280" }}>By {food.donor?.name}</span>
                    <span className="btn btn-primary btn-sm">View</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 32 }}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    style={{
                      padding: "8px 14px", borderRadius: 8, border: "1.5px solid",
                      borderColor: p === page ? "#2d8a57" : "#e5e7eb",
                      background: p === page ? "#2d8a57" : "white",
                      color: p === page ? "white" : "#4b5563",
                      cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}