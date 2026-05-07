import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateProfile, changePassword } from "../api/api";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState("profile");
  const [form, setForm] = useState({ name: user?.name||"", phone: user?.phone||"", address: user?.address||"" });
  const [passForm, setPassForm] = useState({ currentPassword:"", newPassword:"", confirm:"" });
  const [msg, setMsg] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg("");
    try {
      const r = await updateProfile(form);
      setUser(r.data.user);
      setMsg("✅ Profile updated successfully!");
    } catch (err) {
      setMsg("❌ " + (err.response?.data?.message || "Failed."));
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirm) {
      setPassMsg("❌ New passwords do not match."); return;
    }
    setSaving(true); setPassMsg("");
    try {
      await changePassword({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      setPassMsg("✅ Password changed successfully!");
      setPassForm({ currentPassword:"", newPassword:"", confirm:"" });
    } catch (err) {
      setPassMsg("❌ " + (err.response?.data?.message || "Failed."));
    } finally { setSaving(false); }
  };

  const ROLE_BADGE = { donor:"🍽️ Donor", ngo:"🤝 NGO", admin:"🛡️ Admin" };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 680 }}>
        <div className="page-header">
          <h1 className="page-title">👤 My Profile</h1>
          <p className="page-subtitle">Manage your account information</p>
        </div>

        {/* Profile Header Card */}
        <div className="card" style={{ marginBottom:24, padding:"28px 32px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:20, flexWrap:"wrap" }}>
            <div style={{
              width:72, height:72, borderRadius:"50%",
              background:"linear-gradient(135deg, #2d8a57, #3dbf72)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:"1.8rem", color:"white", fontFamily:"'Syne',sans-serif", fontWeight:800,
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:"1.4rem", fontWeight:800 }}>{user?.name}</h2>
              <p style={{ color:"#6b7280", fontSize:"0.9rem" }}>{user?.email}</p>
              <div style={{ display:"flex", gap:8, marginTop:6 }}>
                <span className="badge badge-green">{ROLE_BADGE[user?.role]}</span>
                {user?.isVerified
                  ? <span className="badge badge-green">✓ Verified</span>
                  : <span className="badge badge-amber">Pending Verification</span>}
              </div>
            </div>
            <div style={{ marginLeft:"auto", display:"flex", gap:16 }}>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:"1.5rem", fontWeight:800, color:"#2d8a57" }}>
                  {user?.rewardPoints || 0}
                </div>
                <div style={{ fontSize:"0.78rem", color:"#9ca3af" }}>Points</div>
              </div>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:"1.5rem", fontWeight:800, color:"#f59e0b" }}>
                  {user?.trustScore || 0}
                </div>
                <div style={{ fontSize:"0.78rem", color:"#9ca3af" }}>Trust Score</div>
              </div>
              {user?.role === "donor" && (
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:"1.5rem", fontWeight:800, color:"#8b5cf6" }}>
                    {user?.totalDonations || 0}
                  </div>
                  <div style={{ fontSize:"0.78rem", color:"#9ca3af" }}>Donations</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tab-nav" style={{ marginBottom:24 }}>
          <button className={`tab-btn ${tab==="profile"?"active":""}`} onClick={() => setTab("profile")}>Edit Profile</button>
          <button className={`tab-btn ${tab==="password"?"active":""}`} onClick={() => setTab("password")}>Change Password</button>
        </div>

        {/* Edit Profile */}
        {tab === "profile" && (
          <div className="card">
            {msg && <div className={`alert ${msg.startsWith("❌")?"alert-error":"alert-success"}`}>{msg}</div>}
            <form onSubmit={handleProfileSave}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" className="form-control" value={form.name} onChange={(e) => setForm({...form,name:e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" className="form-control" value={user?.email} disabled style={{background:"#f9fafb",color:"#9ca3af"}} />
                <small style={{color:"#9ca3af",fontSize:"0.78rem"}}>Email cannot be changed</small>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Phone Number</label>
                  <input type="tel" className="form-control" value={form.phone} onChange={(e) => setForm({...form,phone:e.target.value})} placeholder="9876543210" />
                </div>
                <div className="form-group">
                  <label>Address / City</label>
                  <input type="text" className="form-control" value={form.address} onChange={(e) => setForm({...form,address:e.target.value})} placeholder="City, State" />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        )}

        {/* Change Password */}
        {tab === "password" && (
          <div className="card">
            {passMsg && <div className={`alert ${passMsg.startsWith("❌")?"alert-error":"alert-success"}`}>{passMsg}</div>}
            <form onSubmit={handlePasswordChange}>
              <div className="form-group">
                <label>Current Password</label>
                <input type="password" className="form-control" value={passForm.currentPassword} onChange={(e) => setPassForm({...passForm,currentPassword:e.target.value})} required />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input type="password" className="form-control" value={passForm.newPassword} onChange={(e) => setPassForm({...passForm,newPassword:e.target.value})} minLength={6} required />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input type="password" className="form-control" value={passForm.confirm} onChange={(e) => setPassForm({...passForm,confirm:e.target.value})} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Updating..." : "Change Password"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}