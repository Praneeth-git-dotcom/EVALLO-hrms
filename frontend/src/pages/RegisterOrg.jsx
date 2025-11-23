import React, { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/RegisterOrg.css";

export default function RegisterOrg({ onLogin, theme = {} }) {
  const [form, setForm] = useState({
    orgName: "My Org",
    adminName: "Admin",
    email: "admin@test.com",
    password: "password",
  });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // apply theme vars to inline style on component root so colors are dynamic
  const themeStyle = {
    // defaults; override with provided theme prop
    "--accent": theme.accent || "var(--accent-default)",
    "--accent-2": theme.accent2 || "var(--accent2-default)",
    "--card-bg": theme.card || "var(--card-default)",
    "--bg-start": theme.bgStart || "var(--bg-start-default)",
    "--bg-end": theme.bgEnd || "var(--bg-end-default)",
  };

  useEffect(() => {
    // optional: if you want initial data from server, fetch here
  }, []);

  const emailValid = /^\S+@\S+\.\S+$/.test(form.email);
  const passwordValid = form.password.length >= 6;
  const orgValid = form.orgName.trim().length >= 2;
  const adminValid = form.adminName.trim().length >= 2;
  const formValid = emailValid && passwordValid && orgValid && adminValid;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
    setErr("");
  };

  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ orgName: true, adminName: true, email: true, password: true });
    setErr("");

    if (!formValid) {
      setErr("Please fix highlighted fields.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/register", {
        orgName: form.orgName,
        adminName: form.adminName,
        email: form.email,
        password: form.password,
      });

      const token = res?.data?.token ?? res?.data?.data?.token;
      if (token) localStorage.setItem("token", token);

      // try to extract org name and persist for dashboard
      const data = res?.data ?? {};
      const user = data.user ?? data;
      const orgName =
        user?.org?.name ??
        user?.orgName ??
        data?.orgName ??
        data?.organisationName ??
        null;

      if (orgName) localStorage.setItem("orgName", orgName);

      if (typeof onLogin === "function") onLogin(token);
    } catch (error) {
      console.error(error);
      setErr(error?.response?.data?.message || error?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reg-root-modern" style={themeStyle}>
      <div className="reg-card-modern" role="region" aria-labelledby="reg-title">
        <header className="reg-head">
          <div className="brand">
            <div className="logo">Ev</div>
            <div>
              <h2 id="reg-title">Create organisation</h2>
              <p className="muted">Create your organisation and an admin account</p>
            </div>
          </div>
          <div className="brand-accent" aria-hidden />
        </header>

        <form className="reg-form" onSubmit={submit} noValidate>
          <label className="reg-field">
            <span className="reg-label">Organisation name</span>
            <input
              name="orgName"
              value={form.orgName}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={touched.orgName && !orgValid}
              aria-describedby={touched.orgName && !orgValid ? "org-err" : undefined}
              placeholder="Acme Inc."
            />
            {touched.orgName && !orgValid && <div id="org-err" className="reg-error">Organisation name should be at least 2 characters.</div>}
          </label>

          <label className="reg-field">
            <span className="reg-label">Admin name</span>
            <input
              name="adminName"
              value={form.adminName}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={touched.adminName && !adminValid}
              aria-describedby={touched.adminName && !adminValid ? "admin-err" : undefined}
              placeholder="Jane Doe"
            />
            {touched.adminName && !adminValid && <div id="admin-err" className="reg-error">Admin name should be at least 2 characters.</div>}
          </label>

          <label className="reg-field">
            <span className="reg-label">Admin email</span>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={touched.email && !emailValid}
              aria-describedby={touched.email && !emailValid ? "email-err" : undefined}
              placeholder="admin@example.com"
              autoComplete="email"
            />
            {touched.email && !emailValid && <div id="email-err" className="reg-error">Please provide a valid email address.</div>}
          </label>

          <label className="reg-field">
            <div className="label-row">
              <span className="reg-label">Password</span>
              <small className="muted-small">min 6 characters</small>
            </div>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={touched.password && !passwordValid}
              aria-describedby={touched.password && !passwordValid ? "pwd-err" : undefined}
              placeholder="Choose a password"
              autoComplete="new-password"
            />
            {touched.password && !passwordValid && <div id="pwd-err" className="reg-error">Password must be at least 6 characters.</div>}
          </label>

          <div className="reg-actions">
            <button className="btn-primary" type="submit" disabled={!formValid || loading}>
              {loading ? <span className="spinner" aria-hidden /> : null}
              <span>{loading ? "Creating..." : "Create organisation"}</span>
            </button>
          </div>

          {err && <div className="reg-error general">{err}</div>}
        </form>
      </div>
    </div>
  );
}
