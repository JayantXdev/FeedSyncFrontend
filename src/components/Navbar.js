import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const getDashboardPath = () => {
    if (!user) return "/";
    if (user.role === "donor") return "/donor/dashboard";
    if (user.role === "ngo") return "/ngo/dashboard";
    return "/admin/dashboard";
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          <span style={styles.logoIcon}>🌿</span>
          <span style={styles.logoText}>FeedSync</span>
        </Link>

        <div style={styles.links}>
          <Link to="/food" style={{ ...styles.link, ...(isActive("/food") ? styles.linkActive : {}) }}>
            Browse Food
          </Link>
          <Link to="/ngos" style={{ ...styles.link, ...(isActive("/ngos") ? styles.linkActive : {}) }}>
            NGOs
          </Link>

          {user && (
            <>
              {user.role === "donor" && (
                <Link to="/post-food" style={styles.postBtn}>+ Donate Food</Link>
              )}
              <Link to={getDashboardPath()} style={{ ...styles.link, ...(isActive(getDashboardPath()) ? styles.linkActive : {}) }}>
                Dashboard
              </Link>
              <Link to="/notifications" style={styles.link}>🔔</Link>
              <Link to="/profile" style={styles.link}>
                <span style={styles.avatar}>{user.name?.charAt(0).toUpperCase()}</span>
              </Link>
              <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
            </>
          )}

          {!user && (
            <>
              <Link to="/login" style={{ ...styles.link, ...(isActive("/login") ? styles.linkActive : {}) }}>Login</Link>
              <Link to="/register" style={styles.registerBtn}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: "white",
    borderBottom: "1px solid #e5e7eb",
    position: "sticky",
    top: 0,
    zIndex: 100,
    height: 70,
    display: "flex",
    alignItems: "center",
    boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
  },
  container: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "0 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  logo: { display: "flex", alignItems: "center", gap: 8, textDecoration: "none" },
  logoIcon: { fontSize: "1.4rem" },
  logoText: { fontFamily: "'Syne', sans-serif", fontSize: "1.4rem", fontWeight: 800, color: "#1a5c3a" },
  links: { display: "flex", alignItems: "center", gap: 8 },
  link: {
    padding: "8px 14px",
    borderRadius: 8,
    fontSize: "0.92rem",
    fontWeight: 500,
    color: "#4b5563",
    textDecoration: "none",
    transition: "all 0.2s",
  },
  linkActive: { background: "#e8f7ef", color: "#1a5c3a" },
  postBtn: {
    padding: "8px 16px",
    borderRadius: 8,
    fontSize: "0.88rem",
    fontWeight: 600,
    background: "#2d8a57",
    color: "white",
    textDecoration: "none",
  },
  registerBtn: {
    padding: "8px 16px",
    borderRadius: 8,
    fontSize: "0.88rem",
    fontWeight: 600,
    background: "#2d8a57",
    color: "white",
    textDecoration: "none",
  },
  logoutBtn: {
    padding: "8px 14px",
    borderRadius: 8,
    fontSize: "0.88rem",
    background: "transparent",
    border: "1.5px solid #e5e7eb",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    color: "#4b5563",
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: "50%",
    background: "#2d8a57",
    color: "white",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: "0.95rem",
  },
};