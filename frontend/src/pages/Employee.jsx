import React, { useEffect, useState } from 'react';
import api from '../services/api';
import EmployeeForm from './EmployeeForm';

export default function Employee() {
  const [employeeList, setEmployeeList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/employees');    // plural API (backend requirement)
      setEmployeeList(res.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const create = async (payload) => {
    await api.post('/employees', payload);       // plural API path
    setShowForm(false);
    load();
  };

  const update = async (id, payload) => {
    await api.put(`/employees/${id}`, payload);  // plural API path
    setEditing(null);
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this employee?')) return;
    await api.delete(`/employees/${id}`);        // plural API path
    load();
  };

  return (
    <div>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h3>Employee</h3>
        <div>
          <button className="btn" onClick={() => setShowForm(true)}>Add</button>
        </div>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <ul>
          {employeeList.map(e => (
            <li key={e.id} style={{
              display:'flex',
              justifyContent:'space-between',
              padding:8,
              borderBottom:'1px solid #eee'
            }}>
              <div>
                <div style={{fontWeight:700}}>{e.first_name} {e.last_name}</div>
                <div style={{color:'#666'}}>{e.email} · {e.phone}</div>
              </div>
              <div style={{display:'flex', gap:8}}>
                <button className="btn btn-ghost" onClick={() => setEditing(e)}>Edit</button>
                <button className="btn btn-ghost" onClick={() => remove(e.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {showForm && (
        <EmployeeForm
          onCancel={() => setShowForm(false)}
          onSave={create}
        />
      )}

      {editing && (
        <EmployeeForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSave={(data) => update(editing.id, data)}
        />
      )}
    </div>
  );
}
