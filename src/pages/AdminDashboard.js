import React, { useEffect, useState } from "react";
import { getAdminDashboard, getAllUsers, deleteUser, verifyUser, getAllFood } from "../api/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [foods, setFoods] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dash, usersRes] = await Promise.all([
        getAdminDashboard(),
        getAllUsers({ limit: 100 }),
      ]);
      setStats(dash.data.stats);
      setMonthly(dash.data.monthlyDonations || []);
      setUsers(usersRes.data.users);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await deleteUser(id);
      setUsers((p) => p.filter((u) => u._id !== id));
      setMsg("✅ User deleted.");
    } catch { setMsg("❌ Failed to delete."); }
  };

  const handleVerify = async (id) => {
    try {
      await verifyUser(id);
      setUsers((p) => p.map((u) => u._id === id ? { ...u, isVerified: true } : u));
      setMsg("✅ User verified.");
    } catch { setMsg("❌ Failed to verify."); }
  };

  const filtered = roleFilter ? users.filter((u) => u.role === roleFilter) : users;

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const maxMonthly = Math.max(...monthly.map((m) => m.count), 1);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header" style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:16 }}>
          <div>
            <h1 className="page-title">🛡️ Admin Dashboard</h1>
            <p className="page-subtitle">Platform-wide overview and management</p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchData}>↻ Refresh</button>
        </div>

        {msg && <div className={`alert ${msg.startsWith("❌") ? "alert-error" : "alert-success"}`} style={{marginBottom:20}}>{msg}</div>}

        {/* Tabs */}
        <div className="tab-nav">
          {["overview","users","food"].map((t) => (
            <button key={t} className={`tab-btn ${tab===t?"active":""}`} onClick={()=>setTab(t)}>
              {t==="overview"?"📊 Overview":t==="users"?"👥 Users":"🍽️ Food"}
            </button>
          ))}
        </div>

        {/* ── Overview ── */}
        {tab === "overview" && stats && (
          <>
            {/* Stat Cards */}
            <div className="grid-4" style={{marginBottom:28}}>
              {[
                {icon:"👥", value:stats.totalUsers, label:"Total Users", color:"#3b82f6"},
                {icon:"🍽️", value:stats.totalFood, label:"Food Listings", color:"#2d8a57"},
                {icon:"✅", value:stats.deliveredFood, label:"Delivered", color:"#10b981"},
                {icon:"🤝", value:stats.totalRequests, label:"Total Requests", color:"#8b5cf6"},
                {icon:"🏠", value:stats.verifiedNGOs, label:"Verified NGOs", color:"#f59e0b"},
                {icon:"⏳", value:stats.pendingFood, label:"Pending Food", color:"#ef4444"},
                {icon:"🌿", value:`${Number(stats.totalCarbonSaved||0).toFixed(1)}kg`, label:"CO₂ Saved", color:"#059669"},
                {icon:"📦", value:stats.completedRequests, label:"Completed", color:"#0ea5e9"},
              ].map((s,i) => (
                <div key={i} className="stat-card" style={{borderLeft:`4px solid ${s.color}`}}>
                  <div className="stat-icon">{s.icon}</div>
                  <div className="stat-value" style={{color:s.color}}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Bar Chart - Monthly Donations */}
            <div className="card" style={{marginBottom:24}}>
              <h3 style={{fontFamily:"'Syne',sans-serif",marginBottom:20,fontSize:"1.1rem"}}>📈 Monthly Food Donations</h3>
              {monthly.length === 0 ? (
                <div style={{color:"#9ca3af",textAlign:"center",padding:"40px 0"}}>No data yet</div>
              ) : (
                <div style={{display:"flex",alignItems:"flex-end",gap:12,height:160,padding:"0 8px"}}>
                  {monthly.map((m,i) => {
                    const h = Math.round((m.count / maxMonthly) * 120);
                    return (
                      <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
                        <span style={{fontSize:"0.75rem",color:"#6b7280",fontWeight:600}}>{m.count}</span>
                        <div style={{
                          width:"100%", height:h, minHeight:8,
                          background:"linear-gradient(180deg,#3dbf72,#2d8a57)",
                          borderRadius:"6px 6px 0 0",
                          transition:"height 0.4s ease",
                        }}/>
                        <span style={{fontSize:"0.72rem",color:"#9ca3af"}}>
                          {MONTH_NAMES[(m._id.month-1)%12]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Role Distribution */}
            <div className="grid-2">
              <div className="card">
                <h3 style={{fontFamily:"'Syne',sans-serif",marginBottom:16,fontSize:"1rem"}}>👤 User Roles</h3>
                {[
                  {label:"Donors", value:stats.totalDonors, total:stats.totalUsers, color:"#2d8a57"},
                  {label:"NGOs", value:stats.totalNGOs, total:stats.totalUsers, color:"#3b82f6"},
                  {label:"Admins", value:stats.totalUsers-(stats.totalDonors+stats.totalNGOs), total:stats.totalUsers, color:"#8b5cf6"},
                ].map((r) => (
                  <div key={r.label} style={{marginBottom:14}}>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:"0.88rem",marginBottom:6}}>
                      <span style={{fontWeight:500}}>{r.label}</span>
                      <span style={{color:"#6b7280"}}>{r.value}</span>
                    </div>
                    <div style={{background:"#f3f4f6",borderRadius:999,height:8,overflow:"hidden"}}>
                      <div style={{
                        width:`${Math.round((r.value/Math.max(r.total,1))*100)}%`,
                        height:"100%", background:r.color, borderRadius:999,
                      }}/>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card">
                <h3 style={{fontFamily:"'Syne',sans-serif",marginBottom:16,fontSize:"1rem"}}>🍽️ Food Status</h3>
                {[
                  {label:"Pending", value:stats.pendingFood, color:"#f59e0b"},
                  {label:"Delivered", value:stats.deliveredFood, color:"#10b981"},
                  {label:"Expired", value:stats.expiredFood||0, color:"#ef4444"},
                ].map((r) => (
                  <div key={r.label} style={{marginBottom:14}}>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:"0.88rem",marginBottom:6}}>
                      <span style={{fontWeight:500}}>{r.label}</span>
                      <span style={{color:"#6b7280"}}>{r.value}</span>
                    </div>
                    <div style={{background:"#f3f4f6",borderRadius:999,height:8,overflow:"hidden"}}>
                      <div style={{
                        width:`${Math.round((r.value/Math.max(stats.totalFood,1))*100)}%`,
                        height:"100%", background:r.color, borderRadius:999,
                      }}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── Users Tab ── */}
        {tab === "users" && (
          <>
            <div style={{display:"flex",gap:12,marginBottom:20,flexWrap:"wrap"}}>
              {["","donor","ngo","admin"].map((r) => (
                <button
                  key={r}
                  className={`btn btn-sm ${roleFilter===r?"btn-primary":"btn-secondary"}`}
                  onClick={() => setRoleFilter(r)}
                >
                  {r===""?"All":r.charAt(0).toUpperCase()+r.slice(1)}s
                </button>
              ))}
              <span style={{marginLeft:"auto",color:"#6b7280",fontSize:"0.88rem",lineHeight:"32px"}}>
                {filtered.length} users
              </span>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th><th>Email</th><th>Role</th><th>Trust Score</th>
                    <th>Verified</th><th>Joined</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u._id}>
                      <td><strong>{u.name}</strong></td>
                      <td style={{fontSize:"0.85rem"}}>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role==="donor"?"badge-green":u.role==="ngo"?"badge-blue":"badge-amber"}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>{u.trustScore}</td>
                      <td>
                        {u.isVerified
                          ? <span className="badge badge-green">✓ Yes</span>
                          : <span className="badge badge-red">No</span>}
                      </td>
                      <td style={{fontSize:"0.82rem"}}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div style={{display:"flex",gap:6}}>
                          {!u.isVerified && (
                            <button className="btn btn-primary btn-sm" onClick={() => handleVerify(u._id)}>Verify</button>
                          )}
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── Food Tab ── */}
        {tab === "food" && (
          <AdminFoodTab />
        )}
      </div>
    </div>
  );
}

function AdminFoodTab() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    import("../api/api").then(({ getAllFood }) => {
      getAllFood({ limit: 50 }).then((r) => {
        setFoods(r.data.foods);
        setLoading(false);
      }).catch(() => setLoading(false));
    });
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Title</th><th>Donor</th><th>Quantity</th>
            <th>Location</th><th>Status</th><th>Expiry</th>
          </tr>
        </thead>
        <tbody>
          {foods.map((f) => (
            <tr key={f._id}>
              <td><strong>{f.title}</strong></td>
              <td style={{fontSize:"0.85rem"}}>{f.donor?.name}</td>
              <td>{f.quantity} {f.quantityUnit}</td>
              <td>{f.location}</td>
              <td><span className={`badge status-${f.status}`}>{f.status}</span></td>
              <td style={{fontSize:"0.82rem"}}>{new Date(f.expiryTime).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}