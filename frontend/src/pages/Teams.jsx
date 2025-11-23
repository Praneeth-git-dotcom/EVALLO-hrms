// src/pages/Teams.jsx
import React, { useEffect, useState } from "react";
import api from "../services/api";
import Modal from "../components/Modal";
import TeamForm from "./TeamForm";

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [assignTo, setAssignTo] = useState(null);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const load = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [tres, eres] = await Promise.all([api.get("/teams"), api.get("/employees")]);
      const tdata = Array.isArray(tres.data) ? tres.data : tres.data?.data ?? [];
      const edata = Array.isArray(eres.data) ? eres.data : eres.data?.data ?? [];
      setTeams(tdata);
      setEmployees(edata);
    } catch (e) {
      console.error("Failed to load teams/employees:", e);
      setErrorMsg(e.response?.data?.message || e.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createTeam = async (data) => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      await api.post("/teams", data);
      setShowNew(false);
      await load();
    } catch (e) {
      console.error("createTeam error:", e);
      setErrorMsg(e.response?.data?.message || e.message || "Failed to create team");
    } finally {
      setSubmitting(false);
    }
  };

  const updateTeam = async (id, data) => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      await api.put(`/teams/${id}`, data);
      setEditing(null);
      await load();
    } catch (e) {
      console.error("updateTeam error:", e);
      setErrorMsg(e.response?.data?.message || e.message || "Failed to update team");
    } finally {
      setSubmitting(false);
    }
  };

  const assign = async (teamId, employeeId) => {
    setErrorMsg("");
    try {
      await api.post(`/teams/${teamId}/assign`, { employeeId: Number(employeeId) });
      setAssignTo(null);
      await load();
    } catch (e) {
      console.error("assign error:", e);
      setErrorMsg(e.response?.data?.message || e.message || "Failed to assign employee");
    }
  };

  const unassign = async (teamId, employeeId) => {
    setErrorMsg("");
    try {
      await api.post(`/teams/${teamId}/unassign`, { employeeId: Number(employeeId) });
      await load();
    } catch (e) {
      console.error("unassign error:", e);
      setErrorMsg(e.response?.data?.message || e.message || "Failed to unassign employee");
    }
  };

  const deleteTeam = async (id) => {
    if (!confirm("Delete this team?")) return;
    setErrorMsg("");
    try {
      await api.delete(`/teams/${id}`);
      await load();
    } catch (e) {
      console.error("deleteTeam error:", e);
      setErrorMsg(e.response?.data?.message || e.message || "Failed to delete team");
    }
  };

  return (
    <div>
      <div className="header-row" style={{ marginBottom: 12 }}>
        <h3 style={{ margin: 0 }}>Teams</h3>
        <div className="controls">
          <button className="btn" onClick={() => setShowNew(true)}>Create team</button>
        </div>
      </div>

      {errorMsg && <div style={{ color: "red", marginBottom: 8 }}>{errorMsg}</div>}

      {loading ? (
        <div className="center p-sm">Loading...</div>
      ) : (
        <ul className="list" style={{ padding: 0, margin: 0 }}>
          {teams.map((team) => (
            <li key={team.id} className="item" style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: 12, borderBottom: "1px solid #eee" }}>
              <div>
                <div style={{ fontWeight: 700 }}>{team.name}</div>
                <div className="meta" style={{ color: "#666" }}>{team.description}</div>
                {Array.isArray(team.members) && (
                  <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {team.members.map((m) => (
                      <div key={m.id} style={{ background: "#f5f7fb", padding: "6px 8px", borderRadius: 8, display: "flex", gap: 8, alignItems: "center" }}>
                        <span style={{ fontSize: 13 }}>{m.first_name ? `${m.first_name} ${m.last_name || ""}` : m.name || m.email}</span>
                        <button className="btn btn-ghost" style={{ padding: "4px 6px" }} onClick={() => unassign(team.id, m.id)}>Remove</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button className="btn btn-ghost" onClick={() => setAssignTo(team)}>Assign</button>
                <button className="btn btn-ghost" onClick={() => setEditing(team)}>Edit</button>
                <button className="btn btn-ghost" onClick={() => deleteTeam(team.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {showNew && (
        <Modal title="Create team" onClose={() => setShowNew(false)}>
          <TeamForm onSave={createTeam} onClose={() => setShowNew(false)} submitting={submitting} />
        </Modal>
      )}

      {editing && (
        <Modal title="Edit team" onClose={() => setEditing(null)}>
          <TeamForm initial={editing} onSave={(data) => updateTeam(editing.id, data)} onClose={() => setEditing(null)} submitting={submitting} />
        </Modal>
      )}

      {assignTo && (
        <Modal title={`Assign to ${assignTo.name}`} onClose={() => setAssignTo(null)}>
          <div className="field">
            <label className="hint">Choose employee</label>
            <select
              className="input full"
              defaultValue=""
              onChange={(e) => {
                const val = e.target.value;
                if (!val) return;
                assign(assignTo.id, val);
              }}
            >
              <option value="">-- select employee --</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.first_name} {emp.last_name} — {emp.email}
                </option>
              ))}
            </select>

            <div style={{ marginTop: 12 }}>
              <button className="btn btn-ghost" onClick={() => setAssignTo(null)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
