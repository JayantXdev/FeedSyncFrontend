import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getFoodById, createRequest, getMyNGO } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function FoodDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [message, setMessage] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    getFoodById(id)
      .then((r) => setFood(r.data.food))
      .catch(() => navigate("/food"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleRequest = async () => {
    if (!user) return navigate("/login");
    setRequesting(true);
    setMessage("");
    try {
      await createRequest({ foodId: id, note });
      setMessage("success:Request sent! Waiting for donor approval.");
      setFood((prev) => ({ ...prev, isAvailable: false, status: "accepted" }));
    } catch (err) {
      setMessage("error:" + (err.response?.data?.message || "Request failed."));
    } finally {
      setRequesting(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (!food) return null;

  const hoursLeft = Math.max(0, Math.floor((new Date(food.expiryTime) - new Date()) / 3600000));
  const isExpired = new Date(food.expiryTime) < new Date();
  const msgType = message.startsWith("success:") ? "success" : "error";
  const msgText = message.replace(/^(success|error):/, "");

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 800 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 20 }}>
          ← Back
        </button>

        <div className="card" style={{ padding: 36 }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
            <div>
              <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "1.8rem", fontWeight: 800, color: "#1f2937" }}>{food.title}</h1>
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                <span className={`badge status-${food.status}`}>{food.status}</span>
                <span className={`badge ${food.foodType === "veg" ? "badge-green" : "badge-amber"}`}>
                  {food.foodType === "veg" ? "🥦 Veg" : food.foodType === "non-veg" ? "🍗 Non-Veg" : "🍱 Mixed"}
                </span>
                {isExpired && <span className="badge badge-red">⚠️ Expired</span>}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: "2rem", fontWeight: 800, color: "#2d8a57" }}>
                {food.quantity} <span style={{ fontSize: "1rem", color: "#6b7280" }}>{food.quantityUnit}</span>
              </div>
              <div style={{ fontSize: "0.82rem", color: "#6b7280" }}>Available quantity</div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid-2" style={{ marginBottom: 24 }}>
            {[
              { label: "📍 Location", value: food.location },
              { label: "⏰ Expires", value: new Date(food.expiryTime).toLocaleString() },
              { label: "👤 Donor", value: food.donor?.name },
              { label: "📞 Contact", value: food.donor?.phone || "N/A" },
              { label: "⌛ Time Left", value: isExpired ? "Expired" : `${hoursLeft} hours` },
              { label: "🌿 CO₂ Saved", value: `${food.carbonSaved} kg` },
            ].map((item) => (
              <div key={item.label} style={{ background: "#f9fafb", borderRadius: 12, padding: "14px 18px" }}>
                <div style={{ fontSize: "0.78rem", color: "#9ca3af", marginBottom: 4 }}>{item.label}</div>
                <div style={{ fontWeight: 600, color: "#1f2937" }}>{item.value}</div>
              </div>
            ))}
          </div>

          {food.description && (
            <div style={{ marginBottom: 20 }}>
              <h3 style={{ fontFamily: "'Syne', sans-serif", marginBottom: 8, fontSize: "1rem" }}>Description</h3>
              <p style={{ color: "#4b5563", lineHeight: 1.7 }}>{food.description}</p>
            </div>
          )}

          {/* AI Suggestion */}
          {food.aiSuggestion && (
            <div className="ai-suggestion" style={{ marginBottom: 24 }}>
              <strong>🤖 AI Recommendation:</strong> {food.aiSuggestion}
            </div>
          )}

          {/* Alert */}
          {msgText && <div className={`alert alert-${msgType}`}>{msgText}</div>}

          {/* Request Section */}
          {user?.role === "ngo" && food.isAvailable && !isExpired && (
            <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: 20 }}>
              <h3 style={{ fontFamily: "'Syne', sans-serif", marginBottom: 12 }}>Request This Food</h3>
              <div className="form-group">
                <label>Note for Donor (optional)</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="e.g. We serve 50+ children daily and can pick up within 1 hour..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <button className="btn btn-primary btn-lg" onClick={handleRequest} disabled={requesting}>
                {requesting ? "Sending Request..." : "🤝 Request This Food"}
              </button>
            </div>
          )}

          {!food.isAvailable && food.status === "accepted" && (
            <div className="alert alert-warning" style={{ marginTop: 16 }}>
              ⏳ This food has already been requested and is pending pickup.
            </div>
          )}

          {!user && (
            <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: 20, textAlign: "center" }}>
              <p style={{ color: "#6b7280", marginBottom: 12 }}>Login as an NGO to request this food</p>
              <button className="btn btn-primary" onClick={() => navigate("/login")}>Login to Request</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}