import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMyRequests, getMyNGO, markPicked, completeRequest, registerNGO } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function NGODashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [ngo, setNGO] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("requests");
  const [msg, setMsg] = useState("");
  const [registerForm, setRegisterForm] = useState({ name: "", description: "", location: "", capacity: "", contact: "", email: "" });
  const [registering, setRegistering] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const ngoRes = await getMyNGO();
      setNGO(ngoRes.data.ngo);
      const reqRes = await getMyRequests();
      setRequests(reqRes.data.requests);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handlePicked = async (reqId) => {
    try {
      await markPicked(reqId);
      setRequests((prev) => prev.map((r) => r._id === reqId ? { ...r, status: "picked" } : r));
      setMsg("✅ Marked as picked up!");
    } catch (e) { setMsg("❌ " + e.response?.data?.message); }
  };

  const handleComplete = async (reqId) => {
    try {
      await completeRequest(reqId);
      setRequests((prev) => prev.map((r) => r._id === reqId ? { ...r, status: "completed" } : r));
      setMsg("🎉 Delivery marked as complete!");
    } catch (e) { setMsg("❌ " + e.response?.data?.message); }
  };

  const handleRegisterNGO = async (e) => {
    e.preventDefault();
    setRegistering(true);
    try {
      await registerNGO(registerForm);
      setMsg("✅ NGO registered! Waiting for admin verification.");
      fetchData();
    } catch (err) {
      setMsg("❌ " + (err.response?.data?.message || "Failed."));
    } finally { setRegistering(false); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  // If NGO profile not set up
  if (!ngo) {
    return (
      <div className="page">
        <div className="container" style={{ maxWidth: 600 }}>
          <div className="card" style={{ padding: 36 }}>
            <h2 style={{ fontFamily: "'Syne', sans-serif", marginBottom: 8 }}>Complete Your NGO Profile</h2>
            <p style={{ color: "#6b7280", marginBottom: 24 }}>Set up your NGO profile to start requesting food donations.</p>
            {msg && <div className={`alert ${msg.startsWith("❌") ? "alert-error" : "alert-success"}`}>{msg}</div>}
            <form onSubmit={handleRegisterNGO}>
              {[
                { name: "name", label: "NGO / Organization Name", placeholder: "Hope Foundation" },
                { name: "description", label: "Description", placeholder: "We serve orphans and homeless people..." },
                { name: "location", label: "Location", placeholder: "City, State" },
                { name: "capacity", label: "Daily Capacity (meals/kg)", placeholder: "e.g. 100", type: "number" },
                { name: "contact", label: "Phone Number", placeholder: "9876543210" },
                { name: "email", label: "NGO Email", placeholder: "ngo@example.com" },
              ].map((f) => (
                <div className="form-group" key={f.name}>
                  <label>{f.label}</label>
                  <input
                    type={f.type || "text"}
                    className="form-control"
                    placeholder={f.placeholder}
                    value={registerForm[f.name]}
                    onChange={(e) => setRegisterForm({ ...registerForm, [f.name]: e.target.value })}
                    required
                  />
                </div>
              ))}
              <button type="submit" className="btn btn-primary btn-full" disabled={registering}>
                {registering ? "Registering..." : "Register NGO"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const stats = {
    total: requests.length,
    accepted: requests.filter((r) => r.status === "accepted").length,
    completed: requests.filter((r) => r.status === "completed").length,
    pending: requests.filter((r) => r.status === "requested").length,
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div>
            <h1 className="page-title">🏠 {ngo.name}</h1>
            <p className="page-subtitle">
              NGO Dashboard
              {ngo.isVerified
                ? <span className="badge badge-green" style={{ marginLeft: 10 }}>✓ Verified</span>
                : <span className="badge badge-amber" style={{ marginLeft: 10 }}>Pending Verification</span>}
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <span style={{ background: "#e8f7ef", color: "#1a5c3a", padding: "6px 14px", borderRadius: 999, fontSize: "0.85rem", fontWeight: 600 }}>
              ⭐ {ngo.rating}/5 ({ngo.totalRatings} ratings)
            </span>
            <Link to="/food" className="btn btn-primary">Browse Food</Link>
          </div>
        </div>

        <div className="grid-4" style={{ marginBottom: 28 }}>
          {[
            { icon: "📋", value: stats.total, label: "Total Requests" },
            { icon: "✅", value: stats.accepted, label: "Accepted" },
            { icon: "🎉", value: stats.completed, label: "Completed" },
            { icon: "📦", value: ngo.totalFoodReceived, label: "Total Food Received" },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {msg && <div className={`alert ${msg.startsWith("❌") ? "alert-error" : "alert-success"}`} style={{ marginBottom: 20 }}>{msg}</div>}

        <div className="tab-nav">
          <button className={`tab-btn ${tab === "requests" ? "active" : ""}`} onClick={() => setTab("requests")}>My Requests</button>
          <button className={`tab-btn ${tab === "profile" ? "active" : ""}`} onClick={() => setTab("profile")}>Profile</button>
        </div>

        {tab === "requests" && (
          requests.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📬</div>
              <h3>No requests yet</h3>
              <p>Browse available food and make your first request.</p>
              <Link to="/food" className="btn btn-primary" style={{ marginTop: 16 }}>Browse Food</Link>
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
                  {requests.map((req) => (
                    <tr key={req._id}>
                      <td><strong>{req.food?.title}</strong></td>
                      <td>{req.food?.quantity} {req.food?.quantityUnit}</td>
                      <td>{req.food?.location}</td>
                      <td style={{ fontSize: "0.82rem" }}>{new Date(req.food?.expiryTime).toLocaleString()}</td>
                      <td><span className={`badge status-${req.status}`}>{req.status}</span></td>
                      <td>
                        {req.status === "accepted" && (
                          <button className="btn btn-amber btn-sm" onClick={() => handlePicked(req._id)}>Mark Picked</button>
                        )}
                        {req.status === "picked" && (
                          <button className="btn btn-primary btn-sm" onClick={() => handleComplete(req._id)}>Mark Delivered</button>
                        )}
                        {["requested", "rejected", "completed"].includes(req.status) && "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {tab === "profile" && (
          <div className="card">
            <h3 style={{ fontFamily: "'Syne', sans-serif", marginBottom: 16 }}>NGO Profile</h3>
            <div className="grid-2">
              {[
                ["Name", ngo.name],
                ["Location", ngo.location],
                ["Contact", ngo.contact],
                ["Capacity", `${ngo.capacity} units`],
                ["Current Load", ngo.currentLoad],
                ["Registration No.", ngo.registrationNumber || "—"],
              ].map(([label, val]) => (
                <div key={label} style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: "0.8rem", color: "#9ca3af" }}>{label}</div>
                  <div style={{ fontWeight: 600, color: "#1f2937" }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}