// src/pages/Teams.jsx
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import TeamForm from './TeamForm';

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');

  const loadTeams = async () => {
    setLoading(true);
    setMsg('');
    try {
      const res = await api.get('/teams');
      console.log('GET /teams', res);
      // adapt if your API wraps data differently: res.data.teams etc.
      setTeams(Array.isArray(res.data) ? res.data : (res.data?.teams || []));
    } catch (err) {
      console.error('Failed to load teams', err);
      setMsg(err?.response?.data?.message || err?.message || 'Failed to load teams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTeams(); }, []);

  // Called by TeamForm after successful create or update
  const handleSaved = () => {
    setShowCreate(false);
    setEditing(null);
    loadTeams();
  };

  const handleCreateClick = () => {
    setEditing(null);   // important: ensure we do NOT pass {} as initial
    setShowCreate(true);
  };

  const handleEditClick = (team) => {
    setShowCreate(false);
    setEditing(team);
  };

  const handleDelete = async (teamId) => {
    if (!confirm('Delete this team?')) return;
    try {
      await api.delete(`/teams/${teamId}`);
      loadTeams();
    } catch (err) {
      console.error('Delete failed', err);
      alert(err?.response?.data?.message || err?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h3>Teams</h3>
        <div>
          <button className="btn" onClick={handleCreateClick}>Add Team</button>
        </div>
      </div>

      {msg && <div style={{color:'crimson', marginTop:8}}>{msg}</div>}

      {loading ? (
        <div>Loading teams…</div>
      ) : (
        <ul style={{marginTop:12}}>
          {teams.length === 0 && <li style={{color:'#666'}}>No teams found</li>}
          {teams.map(t => (
            <li key={t.id} style={{display:'flex', justifyContent:'space-between', padding:8, borderBottom:'1px solid #eee'}}>
              <div>
                <div style={{fontWeight:700}}>{t.name}</div>
                {t.description && <div style={{color:'#666'}}>{t.description}</div>}
              </div>
              <div style={{display:'flex', gap:8}}>
                <button className="btn btn-ghost" onClick={() => handleEditClick(t)}>Edit</button>
                <button className="btn btn-ghost" onClick={() => handleDelete(t.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Create form */}
      {showCreate && (
        <TeamForm
          onSave={handleSaved}
          onCancel={() => setShowCreate(false)}
        />
      )}

      {/* Edit form */}
      {editing && (
        <TeamForm
          initial={editing}
          onSave={handleSaved}
          onCancel={() => setEditing(null)}
        />
      )}
    </div>
  );
}
