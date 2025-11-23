import React from "react";

export default function NavBar({ onLogout }) {
  return (
    <div className="nav container">
      <div className="brand">
        <div className="logo">HR</div>
        <div>
          <div className="app-title">Evallo HRMS</div>
          <div className="hint">People & teams — simple view</div>
        </div>
      </div>

      <div className="nav-actions">
        <button className="btn btn-ghost" title="Refresh" onClick={() => window.location.reload()}>Refresh</button>
        <button className="btn btn-primary" onClick={onLogout}>Logout</button>
      </div>
    </div>
  );
}
