// src/pages/EmployeeForm.jsx
import React, { useState, useEffect, useRef } from 'react';

export default function EmployeeForm({ initial = {}, onSave, onCancel }) {
  const initialRef = useRef(initial);
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: ''
  });

  // Only apply initial once (or when the id changes) to avoid overwriting on every keystroke.
  useEffect(() => {
    // If initial has an id or different reference, update otherwise ignore.
    const changed =
      initialRef.current?.id !== initial?.id ||
      initialRef.current?.first_name !== initial?.first_name ||
      initialRef.current?.email !== initial?.email;

    if (changed) {
      initialRef.current = initial;
      setForm({
        first_name: initial.first_name || '',
        last_name: initial.last_name || '',
        email: initial.email || '',
        phone: initial.phone || ''
      });
      console.log('EmployeeForm: applied initial', initial);
    }
  }, [initial]);

  // debug watcher (remove after verify)
  useEffect(() => {
    console.log('EmployeeForm: form state', form);
  }, [form]);

  const submit = (e) => {
    e.preventDefault();
    if (typeof onSave === 'function') onSave(form);
  };

  const setField = (name, value) => setForm(prev => ({ ...prev, [name]: value }));

  return (
    <div
      className="employee-form-root"
      style={{
        marginTop: 12,
        padding: 12,
        border: '1px solid #ddd',
        borderRadius: 8,
        background: '#fff',
        position: 'relative',
        zIndex: 9999,            // make sure it's above decorative elements
        pointerEvents: 'auto'    // ensure it receives pointer events
      }}
    >
      <form onSubmit={submit}>
        <input
          name="first_name"
          className="input full"
          placeholder="First name"
          value={form.first_name}
          onChange={(e) => { console.log('first_name onChange', e.target.value); setField('first_name', e.target.value); }}
          onFocus={() => console.log('first_name focus')}
          autoComplete="given-name"
        />

        <input
          name="last_name"
          className="input full"
          placeholder="Last name"
          value={form.last_name}
          onChange={(e) => { console.log('last_name onChange', e.target.value); setField('last_name', e.target.value); }}
          onFocus={() => console.log('last_name focus')}
          autoComplete="family-name"
        />

        <input
          name="email"
          className="input full"
          placeholder="Email"
          value={form.email}
          onChange={(e) => { console.log('email onChange', e.target.value); setField('email', e.target.value); }}
          onFocus={() => console.log('email focus')}
          autoComplete="email"
        />

        <input
          name="phone"
          className="input full"
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => { console.log('phone onChange', e.target.value); setField('phone', e.target.value); }}
          onFocus={() => console.log('phone focus')}
          autoComplete="tel"
        />

        <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
          <button className="btn btn-primary" type="submit">Save</button>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
