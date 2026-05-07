import React, { useEffect, useState } from "react";
import { getAllNGOs, getNGORatings } from "../api/api";

function Stars({ rating }) {
  return (
    <span>
      {[1,2,3,4,5].map((s) => (
        <span key={s} style={{ color: s <= Math.round(rating) ? "#f59e0b" : "#e5e7eb", fontSize:"1rem" }}>★</span>
      ))}
      <span style={{ fontSize:"0.82rem", color:"#6b7280", marginLeft:6 }}>{rating?.toFixed(1)||"0.0"}</span>
    </span>
  );
}

export default function NGOList() {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [ratings, setRatings] = useState([]);

  useEffect(() => {
    getAllNGOs({ limit: 50 })
      .then((r) => setNgos(r.data.ngos))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = async (ngo) => {
    setSelected(ngo);
    try {
      const r = await getNGORatings(ngo._id);
      setRatings(r.data.ratings);
    } catch { setRatings([]); }
  };

  const filtered = ngos.filter((n) =>
    n.name.toLowerCase().includes(search.toLowerCase()) ||
    n.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">🏠 NGO Directory</h1>
          <p className="page-subtitle">Find verified NGOs, orphanages, and shelters near you</p>
        </div>

        <div style={{ marginBottom: 24 }}>
          <input
            className="form-control"
            placeholder="🔍 Search by name or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 360 }}
          />
        </div>

        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🏠</div>
            <h3>No NGOs found</h3>
            <p>Try a different search term</p>
          </div>
        ) : (
          <div style={{ display:"flex", gap:24 }}>
            {/* List */}
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                {filtered.map((ngo) => (
                  <div
                    key={ngo._id}
                    className="card"
                    style={{
                      cursor:"pointer",
                      border: selected?._id===ngo._id ? "2px solid #2d8a57" : "1px solid #e5e7eb",
                      padding: 20,
                    }}
                    onClick={() => handleSelect(ngo)}
                  >
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:8 }}>
                      <div>
                        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                          <h3 style={{ fontFamily:"'Syne',sans-serif", fontSize:"1.05rem", fontWeight:700 }}>{ngo.name}</h3>
                          {ngo.isVerified && <span className="badge badge-green" style={{fontSize:"0.7rem"}}>✓ Verified</span>}
                        </div>
                        <div style={{ fontSize:"0.85rem", color:"#6b7280", display:"flex", gap:16, flexWrap:"wrap" }}>
                          <span>📍 {ngo.location}</span>
                          <span>📞 {ngo.contact}</span>
                          <span>👥 Capacity: {ngo.capacity}</span>
                        </div>
                      </div>
                      <div style={{ textAlign:"right" }}>
                        <Stars rating={ngo.rating} />
                        <div style={{ fontSize:"0.78rem", color:"#9ca3af", marginTop:2 }}>{ngo.totalRatings} reviews</div>
                      </div>
                    </div>

                    {ngo.description && (
                      <p style={{ fontSize:"0.85rem", color:"#4b5563", marginTop:10, lineHeight:1.6 }}>
                        {ngo.description.length > 120 ? ngo.description.slice(0,120)+"..." : ngo.description}
                      </p>
                    )}

                    <div style={{ marginTop:10, display:"flex", gap:10, flexWrap:"wrap" }}>
                      <span style={{ fontSize:"0.8rem", background:"#e8f7ef", color:"#1a5c3a", padding:"4px 10px", borderRadius:999 }}>
                        📦 {ngo.totalFoodReceived || 0} received
                      </span>
                      <span style={{ fontSize:"0.8rem", background:"#eff6ff", color:"#1e40af", padding:"4px 10px", borderRadius:999 }}>
                        {ngo.currentLoad || 0}/{ngo.capacity} filled
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Detail Panel */}
            {selected && (
              <div style={{ width: 320, flexShrink:0 }}>
                <div className="card" style={{ position:"sticky", top:90 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                    <h3 style={{ fontFamily:"'Syne',sans-serif", fontSize:"1.1rem", fontWeight:700 }}>{selected.name}</h3>
                    <button onClick={() => setSelected(null)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:"1.1rem", color:"#9ca3af" }}>✕</button>
                  </div>

                  <div style={{ margin:"14px 0" }}>
                    <Stars rating={selected.rating} />
                  </div>

                  {[
                    ["📍 Location", selected.location],
                    ["📞 Contact", selected.contact],
                    ["✉️ Email", selected.email || "N/A"],
                    ["🌐 Website", selected.website || "N/A"],
                    ["👥 Capacity", `${selected.capacity} units/day`],
                    ["📦 Total Received", `${selected.totalFoodReceived || 0} units`],
                  ].map(([k,v]) => (
                    <div key={k} style={{ marginBottom:10 }}>
                      <div style={{ fontSize:"0.75rem", color:"#9ca3af" }}>{k}</div>
                      <div style={{ fontWeight:500, fontSize:"0.9rem", color:"#1f2937" }}>{v}</div>
                    </div>
                  ))}

                  {/* Ratings */}
                  <div style={{ borderTop:"1px solid #e5e7eb", marginTop:16, paddingTop:16 }}>
                    <h4 style={{ fontFamily:"'Syne',sans-serif", fontSize:"0.95rem", marginBottom:12 }}>
                      Recent Reviews ({ratings.length})
                    </h4>
                    {ratings.length === 0 ? (
                      <p style={{ fontSize:"0.85rem", color:"#9ca3af" }}>No reviews yet.</p>
                    ) : (
                      ratings.slice(0,4).map((r) => (
                        <div key={r._id} style={{ marginBottom:12, padding:"10px 12px", background:"#f9fafb", borderRadius:10 }}>
                          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                            <span style={{ fontSize:"0.82rem", fontWeight:600 }}>{r.user?.name}</span>
                            <span style={{ color:"#f59e0b", fontSize:"0.85rem" }}>{"★".repeat(r.rating)}</span>
                          </div>
                          {r.feedback && <p style={{ fontSize:"0.8rem", color:"#4b5563" }}>{r.feedback}</p>}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}