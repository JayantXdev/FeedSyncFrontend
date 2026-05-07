import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFoodStats } from "../api/api";

export default function Home() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getFoodStats().then((r) => setStats(r.data.stats)).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.heroBadge}>🌱 Sustainable Food Redistribution</div>
          <h1 style={styles.heroTitle}>
            Reduce Food Waste.<br />
            <span style={styles.heroAccent}>Feed More Lives.</span>
          </h1>
          <p style={styles.heroSubtitle}>
            FeedSync connects hotels, restaurants, and donors with NGOs, orphanages, and shelters —
            ensuring surplus food reaches those who need it most, before it expires.
          </p>
          <div style={styles.heroButtons}>
            <Link to="/register" className="btn btn-primary btn-lg">Get Started</Link>
            <Link to="/food" className="btn btn-outline btn-lg">Browse Food</Link>
          </div>
        </div>
        <div style={styles.heroIllustration}>
          <div style={styles.heroCard}>
            <div style={{ fontSize: "3rem", marginBottom: 12 }}>🍱</div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "#1a5c3a" }}>
              Fresh Rice & Dal
            </div>
            <div style={{ fontSize: "0.85rem", color: "#4b5563", marginTop: 6 }}>50 plates • Expires in 3h</div>
            <div style={{ marginTop: 12, padding: "8px 12px", background: "#e8f7ef", borderRadius: 8, fontSize: "0.8rem", color: "#1a5c3a" }}>
              ✅ 2 NGOs nearby ready to collect
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      {stats && (
        <section style={styles.statsSection}>
          <div className="container">
            <div className="grid-4">
              {[
                { icon: "🍽️", value: stats.delivered, label: "Meals Delivered" },
                { icon: "🤝", value: stats.total, label: "Food Listings" },
                { icon: "🌿", value: `${stats.totalCarbonSaved?.toFixed(0)} kg`, label: "CO₂ Saved" },
                { icon: "⏳", value: stats.pending, label: "Available Now" },
              ].map((s, i) => (
                <div key={i} className="stat-card" style={{ textAlign: "center" }}>
                  <div className="stat-icon">{s.icon}</div>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section style={styles.howSection}>
        <div className="container">
          <h2 style={styles.sectionTitle}>How FeedSync Works</h2>
          <div className="grid-3" style={{ marginTop: 36 }}>
            {[
              {
                step: "01", icon: "📸", title: "Donors Post Food",
                desc: "Hotels, restaurants, and individuals list surplus food with quantity, location, and expiry details.",
              },
              {
                step: "02", icon: "🤖", title: "AI Smart Matching",
                desc: "Our system analyzes expiry time, quantity, and food type to suggest the best NGO for quick pickup.",
              },
              {
                step: "03", icon: "🚚", title: "NGOs Collect & Distribute",
                desc: "Verified NGOs accept the food, pick it up, and distribute it to those in need — tracked in real time.",
              },
            ].map((item, i) => (
              <div key={i} style={styles.stepCard}>
                <div style={styles.stepNum}>{item.step}</div>
                <div style={styles.stepIcon}>{item.icon}</div>
                <h3 style={styles.stepTitle}>{item.title}</h3>
                <p style={styles.stepDesc}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={styles.ctaSection}>
        <div style={styles.ctaBox}>
          <h2 style={styles.ctaTitle}>Join the Movement Today</h2>
          <p style={styles.ctaDesc}>Whether you have food to give or hungry people to feed — FeedSync connects you.</p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/register" className="btn btn-primary btn-lg">Register as Donor</Link>
            <Link to="/register" className="btn btn-outline btn-lg" style={{ borderColor: "white", color: "white" }}>
              Register as NGO
            </Link>
          </div>
        </div>
      </section>

      {/* SDG Tags */}
      <section style={{ padding: "40px 0", textAlign: "center", background: "#f9fafb" }}>
        <div className="container">
          <p style={{ color: "#9ca3af", fontSize: "0.85rem", marginBottom: 16 }}>Supporting United Nations Sustainable Development Goals</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            {["🥗 SDG 2 - Zero Hunger", "🌍 SDG 12 - Responsible Consumption", "🤝 SDG 17 - Partnerships", "🌱 SDG 13 - Climate Action"].map((sdg) => (
              <span key={sdg} className="badge badge-green" style={{ fontSize: "0.82rem", padding: "6px 14px" }}>{sdg}</span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

const styles = {
  hero: {
    background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #e8f7ef 100%)",
    padding: "80px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 60,
    flexWrap: "wrap",
  },
  heroContent: { maxWidth: 560 },
  heroBadge: {
    display: "inline-block",
    background: "white",
    border: "1px solid #86efac",
    borderRadius: 999,
    padding: "6px 16px",
    fontSize: "0.85rem",
    color: "#166534",
    fontWeight: 500,
    marginBottom: 20,
  },
  heroTitle: { fontFamily: "'Syne', sans-serif", fontSize: "3rem", fontWeight: 800, lineHeight: 1.15, color: "#1f2937" },
  heroAccent: { color: "#2d8a57" },
  heroSubtitle: { color: "#4b5563", fontSize: "1.05rem", margin: "20px 0 32px", lineHeight: 1.7 },
  heroButtons: { display: "flex", gap: 14, flexWrap: "wrap" },
  heroIllustration: { display: "flex", justifyContent: "center" },
  heroCard: {
    background: "white",
    borderRadius: 20,
    padding: 28,
    boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
    maxWidth: 240,
    textAlign: "center",
  },
  statsSection: { padding: "40px 0", background: "white", borderBottom: "1px solid #e5e7eb" },
  howSection: { padding: "80px 0" },
  sectionTitle: { fontFamily: "'Syne', sans-serif", fontSize: "2rem", fontWeight: 800, textAlign: "center", color: "#1f2937" },
  stepCard: {
    background: "white",
    borderRadius: 20,
    padding: 28,
    border: "1px solid #e5e7eb",
    position: "relative",
  },
  stepNum: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "3rem",
    fontWeight: 800,
    color: "#e8f7ef",
    lineHeight: 1,
    marginBottom: 8,
  },
  stepIcon: { fontSize: "2rem", marginBottom: 12 },
  stepTitle: { fontFamily: "'Syne', sans-serif", fontSize: "1.1rem", fontWeight: 700, marginBottom: 10, color: "#1a5c3a" },
  stepDesc: { color: "#4b5563", fontSize: "0.92rem", lineHeight: 1.6 },
  ctaSection: { padding: "60px 24px", background: "linear-gradient(135deg, #1a5c3a, #2d8a57)" },
  ctaBox: { maxWidth: 600, margin: "0 auto", textAlign: "center" },
  ctaTitle: { fontFamily: "'Syne', sans-serif", fontSize: "2rem", fontWeight: 800, color: "white", marginBottom: 14 },
  ctaDesc: { color: "rgba(255,255,255,0.85)", fontSize: "1rem", marginBottom: 28 },
};