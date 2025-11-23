import React, { useState } from "react";
import NavBar from "../components/NavBar";
import Employee from "./Employee";
import Teams from "./Teams";

export default function Dashboard({ onLogout }) {
  const [tab, setTab] = useState("employees");

  return (
    <>
      <NavBar onLogout={onLogout} />
      <div className="container layout">
        <div className="header-row">
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <button className={`btn ${tab==='employees'?'btn-primary':''}`} onClick={()=>setTab("employees")}>Employees</button>
            <button className={`btn ${tab==='teams'?'btn-primary':''}`} onClick={()=>setTab("teams")}>Teams</button>
          </div>
          <div className="hint">You are working inside your organisation</div>
        </div>

        <div className="card">
          {tab === "employees" ? <Employee /> : <Teams />}
        </div>
      </div>
    </>
  );
}
