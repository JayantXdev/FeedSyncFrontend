import React, { useEffect, useState } from "react";
import { getNotifications, markAsRead, markAllRead, deleteNotification } from "../api/api";

const TYPE_ICONS = {
  food_posted: "🍽️",
  request_received: "📬",
  request_accepted: "✅",
  request_rejected: "❌",
  food_picked: "🚚",
  food_delivered: "🎉",
  expiry_alert: "⚠️",
  new_rating: "⭐",
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const r = await getNotifications();
      setNotifications(r.data.notifications);
      setUnread(r.data.unreadCount);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const handleRead = async (id) => {
    try {
      await markAsRead(id);
      setNotifications((p) => p.map((n) => n._id === id ? { ...n, isRead: true } : n));
      setUnread((p) => Math.max(0, p - 1));
    } catch {}
  };

  const handleReadAll = async () => {
    try {
      await markAllRead();
      setNotifications((p) => p.map((n) => ({ ...n, isRead: true })));
      setUnread(0);
    } catch {}
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);
      setNotifications((p) => p.filter((n) => n._id !== id));
    } catch {}
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="page-header" style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <h1 className="page-title">🔔 Notifications</h1>
            <p className="page-subtitle">{unread > 0 ? `${unread} unread` : "All caught up!"}</p>
          </div>
          {unread > 0 && (
            <button className="btn btn-secondary btn-sm" onClick={handleReadAll}>Mark all read</button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🔕</div>
            <h3>No notifications yet</h3>
            <p>You'll get notified about food requests, pickups, and deliveries here.</p>
          </div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {notifications.map((n) => (
              <div
                key={n._id}
                style={{
                  background: n.isRead ? "white" : "#f0fdf4",
                  border: `1px solid ${n.isRead ? "#e5e7eb" : "#86efac"}`,
                  borderRadius: 14,
                  padding: "16px 20px",
                  display: "flex",
                  gap: 14,
                  alignItems: "flex-start",
                  transition: "all 0.2s",
                }}
              >
                <div style={{ fontSize:"1.6rem", flexShrink:0, marginTop:2 }}>
                  {TYPE_ICONS[n.type] || "📢"}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8 }}>
                    <h4 style={{ fontFamily:"'Syne',sans-serif", fontSize:"0.95rem", fontWeight:700, color:"#1f2937" }}>
                      {n.title}
                      {!n.isRead && (
                        <span style={{ display:"inline-block", width:8, height:8, background:"#2d8a57", borderRadius:"50%", marginLeft:8, verticalAlign:"middle" }} />
                      )}
                    </h4>
                    <span style={{ fontSize:"0.75rem", color:"#9ca3af", flexShrink:0 }}>
                      {timeAgo(n.createdAt)}
                    </span>
                  </div>
                  <p style={{ fontSize:"0.88rem", color:"#4b5563", marginTop:4 }}>{n.message}</p>
                </div>
                <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                  {!n.isRead && (
                    <button className="btn btn-secondary btn-sm" onClick={() => handleRead(n._id)} style={{fontSize:"0.75rem",padding:"4px 10px"}}>
                      Read
                    </button>
                  )}
                  <button onClick={() => handleDelete(n._id)} style={{ background:"none", border:"none", cursor:"pointer", color:"#9ca3af", fontSize:"1rem" }}>
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
}