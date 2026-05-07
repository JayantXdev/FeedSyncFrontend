import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createFood } from "../api/api";

export default function PostFood() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "", description: "", quantity: "", quantityUnit: "kg",
    foodType: "veg", location: "", expiryTime: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      const res = await createFood(form);
      setSuccess("🎉 Food posted successfully! +10 reward points earned.");
      setTimeout(() => navigate(`/food/${res.data.food._id}`), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post food.");
    } finally {
      setLoading(false);
    }
  };

  // Min expiry: 30 minutes from now
  const minExpiry = new Date(Date.now() + 30 * 60000).toISOString().slice(0, 16);

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 680 }}>
        <div className="page-header">
          <h1 className="page-title">🍱 Post Food Donation</h1>
          <p className="page-subtitle">Share your surplus food with NGOs and orphanages nearby</p>
        </div>

        <div className="card" style={{ padding: 36 }}>
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Food Title *</label>
              <input type="text" name="title" className="form-control" placeholder="e.g. Fresh Biryani, Dal Makhani, Mixed Snacks" value={form.title} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea name="description" className="form-control" rows={3} placeholder="Describe the food — ingredients, preparation, how it was stored, etc." value={form.description} onChange={handleChange} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Quantity *</label>
                <input type="number" name="quantity" className="form-control" placeholder="e.g. 50" value={form.quantity} onChange={handleChange} min={1} required />
              </div>
              <div className="form-group">
                <label>Unit *</label>
                <select name="quantityUnit" className="form-control" value={form.quantityUnit} onChange={handleChange}>
                  <option value="kg">Kilograms (kg)</option>
                  <option value="plates">Plates</option>
                  <option value="servings">Servings</option>
                  <option value="litres">Litres</option>
                  <option value="boxes">Boxes</option>
                  <option value="packets">Packets</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Food Type *</label>
                <select name="foodType" className="form-control" value={form.foodType} onChange={handleChange}>
                  <option value="veg">🥦 Vegetarian</option>
                  <option value="non-veg">🍗 Non-Vegetarian</option>
                  <option value="both">🍱 Both</option>
                </select>
              </div>
              <div className="form-group">
                <label>Expiry Time *</label>
                <input type="datetime-local" name="expiryTime" className="form-control" value={form.expiryTime} onChange={handleChange} min={minExpiry} required />
              </div>
            </div>

            <div className="form-group">
              <label>Pickup Location *</label>
              <input type="text" name="location" className="form-control" placeholder="e.g. Hotel Grand, Connaught Place, New Delhi" value={form.location} onChange={handleChange} required />
            </div>

            <div style={{ background: "#e8f7ef", borderRadius: 12, padding: "14px 16px", marginBottom: 20, fontSize: "0.88rem", color: "#1a5c3a" }}>
              🌿 Posting this food will earn you <strong>10 reward points</strong> and contribute to your trust score.
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ flex: 1, justifyContent: "center" }}>
                {loading ? "Posting..." : "🚀 Post Food Donation"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}