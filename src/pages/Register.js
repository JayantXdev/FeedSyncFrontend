import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "donor", phone: "", address: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await registerUser(form);
      login(res.data.token, res.data.user);
      const { role } = res.data.user;
      if (role === "donor") navigate("/donor/dashboard");
      else navigate("/ngo/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logoIcon}>🌿</div>
          <h1 style={styles.title}>Join FeedSync</h1>
          <p style={styles.subtitle}>Create your account and start making a difference</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Role Selector */}
        <div style={styles.roleGrid}>
          {[
            { value: "donor", icon: "🍽️", label: "Donor", desc: "Hotels, restaurants, cafes" },
            { value: "ngo", icon: "🤝", label: "NGO", desc: "Orphanages, shelters, NGOs" },
          ].map((r) => (
            <div
              key={r.value}
              onClick={() => setForm({ ...form, role: r.value })}
              style={{
                ...styles.roleCard,
                ...(form.role === r.value ? styles.roleCardActive : {}),
              }}
            >
              <div style={{ fontSize: "1.5rem" }}>{r.icon}</div>
              <div style={{ fontWeight: 700, fontFamily: "'Syne', sans-serif", fontSize: "0.95rem" }}>{r.label}</div>
              <div style={{ fontSize: "0.78rem", color: "#6b7280" }}>{r.desc}</div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name / Organization Name</label>
            <input type="text" name="name" className="form-control" placeholder="e.g. Hotel Grand or Hope Foundation" value={form.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" name="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Password</label>
              <input type="password" name="password" className="form-control" placeholder="Min 6 characters" value={form.password} onChange={handleChange} required minLength={6} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="tel" name="phone" className="form-control" placeholder="9876543210" value={form.phone} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Address / Location</label>
            <input type="text" name="address" className="form-control" placeholder="City, State" value={form.address} onChange={handleChange} />
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account? <Link to="/login" style={{ color: "#2d8a57", fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "calc(100vh - 70px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "linear-gradient(135deg, #f0fdf4, #e8f7ef)" },
  card: { background: "white", borderRadius: 24, padding: "40px 36px", width: "100%", maxWidth: 480, boxShadow: "0 8px 40px rgba(0,0,0,0.1)" },
  header: { textAlign: "center", marginBottom: 24 },
  logoIcon: { fontSize: "2.5rem", marginBottom: 12 },
  title: { fontFamily: "'Syne', sans-serif", fontSize: "1.8rem", fontWeight: 800, color: "#1f2937" },
  subtitle: { color: "#6b7280", marginTop: 6, fontSize: "0.88rem" },
  roleGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 },
  roleCard: {
    border: "2px solid #e5e7eb", borderRadius: 12, padding: "14px 10px", cursor: "pointer",
    textAlign: "center", transition: "all 0.2s", display: "flex", flexDirection: "column", gap: 4, alignItems: "center",
  },
  roleCardActive: { borderColor: "#2d8a57", background: "#e8f7ef" },
  footer: { textAlign: "center", marginTop: 24, color: "#6b7280", fontSize: "0.9rem" },
};