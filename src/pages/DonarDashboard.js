import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyListings, getDonorRequests, acceptRequest, rejectRequest, deleteFood } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function DonorDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState("listings");
  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState("");

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      const [l, r] = await Promise.all([
        getMyListings().catch(() => ({ data: { foods: [] } })),
        getDonorRequests().catch(() => ({ data: { requests: [] } })),
      ]);
      setListings(l.data.foods);
      setRequests(r.data.requests);
      setLoading(false);
    };
    fetch();
  }, []);

  const handleAccept = async (requestId) => {
    try {
      await acceptRequest(requestId);
      setRequests((prev) => prev.map((r) => r._id === requestId ? { ...r, status: "accepted" } : r));
      setActionMsg("✅ Request accepted!");
    } catch (e) { setActionMsg("❌ Error: " + e.response?.data?.message); }
  };

  const handleReject = async (requestId) => {
    try {
      await rejectRequest(requestId, { rejectionReason: "Cannot fulfill at this time." });
      setRequests((prev) => prev.map((r) => r._id === requestId ? { ...r, status: "rejected" } : r));
      setActionMsg("Request rejected.");
    } catch (e) { setActionMsg("❌ Error: " + e.response?.data?.message); }
  };

  const handleDelete = async (foodId) => {
    if (!window.confirm("Delete this listing?")) return;
    try {
      await deleteFood(foodId);
      setListings((prev) => prev.filter((f) => f._id !== foodId));
      setActionMsg("Listing deleted.");
    } catch (e) { setActionMsg("❌ " + e.response?.data?.message); }
  };

  const stats = {
    total: listings.length,
    delivered: listings.filter((f) => f.status === "delivered").length,
    pending: listings.filter((f) => f.status === "pending").length,
    pendingRequests: requests.filter((r) => r.status === "requested").length,
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div>
            <h1 className="page-title">👋 Hello, {user?.name}</h1>
            <p className="page-subtitle">Donor Dashboard — Track your food donations</p>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ background: "#fef3c7", color: "#92400e", padding: "6px 14px", borderRadius: 999, fontSize: "0.85rem", fontWeight: 600 }}>
              ⭐ {user?.rewardPoints || 0} Points
            </span>
            <Link to="/post-food" className="btn btn-primary">+ Post Food</Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: 28 }}>
          {[
            { icon: "📋", value: stats.total, label: "Total Listings" },
            { icon: "✅", value: stats.delivered, label: "Delivered" },
            { icon: "⏳", value: stats.pending, label: "Pending" },
            { icon: "🔔", value: stats.pendingRequests, label: "New Requests" },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {actionMsg && (
          <div className={`alert ${actionMsg.startsWith("❌") ? "alert-error" : "alert-success"}`} style={{ marginBottom: 20 }}>
            {actionMsg}
          </div>
        )}

        {/* Tabs */}
        <div className="tab-nav">
          <button className={`tab-btn ${tab === "listings" ? "active" : ""}`} onClick={() => setTab("listings")}>
            My Listings ({listings.length})
          </button>
          <button className={`tab-btn ${tab === "requests" ? "active" : ""}`} onClick={() => setTab("requests")}>
            Incoming Requests ({requests.length})
          </button>
        </div>

        {/* Listings Tab */}
        {tab === "listings" && (
          listings.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🍽️</div>
              <h3>No listings yet</h3>
              <p>Post your first food donation!</p>
              <Link to="/post-food" className="btn btn-primary" style={{ marginTop: 16 }}>Post Food</Link>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Food</th>
                    <th>Quantity</th>
                    <th>Location</th>
                    <th>Expiry</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map((food) => (
                    <tr key={food._id}>
                      <td><strong>{food.title}</strong></td>
                      <td>{food.quantity} {food.quantityUnit}</td>
                      <td>{food.location}</td>
                      <td style={{ fontSize: "0.82rem" }}>{new Date(food.expiryTime).toLocaleString()}</td>
                      <td><span className={`badge status-${food.status}`}>{food.status}</span></td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(food._id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {/* Requests Tab */}
        {tab === "requests" && (
          requests.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📬</div>
              <h3>No requests yet</h3>
              <p>NGOs will request your food listings here.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Food</th>
                    <th>NGO</th>
                    <th>Contact</th>
                    <th>Note</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req._id}>
                      <td><strong>{req.food?.title}</strong></td>
                      <td>{req.ngo?.name}</td>
                      <td style={{ fontSize: "0.82rem" }}>{req.ngo?.user?.email}</td>
                      <td style={{ fontSize: "0.82rem", maxWidth: 180 }}>{req.note || "—"}</td>
                      <td><span className={`badge status-${req.status}`}>{req.status}</span></td>
                      <td>
                        {req.status === "requested" && (
                          <div style={{ display: "flex", gap: 6 }}>
                            <button className="btn btn-primary btn-sm" onClick={() => handleAccept(req._id)}>Accept</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleReject(req._id)}>Reject</button>
                          </div>
                        )}
                        {req.status !== "requested" && "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </div>
  );
}