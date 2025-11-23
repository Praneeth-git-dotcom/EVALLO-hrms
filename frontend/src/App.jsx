// App.jsx
import React, { useState, useEffect } from "react";
import Login from "./pages/Login";
import RegisterOrg from "./pages/RegisterOrg";
import Dashboard from "./pages/Dashboard";
import "./App.css";

export default function App() {
  // initial token from storage (or null)
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [tab, setTab] = useState("login"); // "login" | "register"

  useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");
  }, [token]);

  // child components may call onLogin(token) OR onLogin() after they set localStorage.
  const handleLogin = (maybeToken) => {
    const tok = maybeToken ?? localStorage.getItem("token");
    if (tok) setToken(tok);
  };

  const handleLogout = () => {
    setToken(null);
  };

  if (!token) {
    return (
      <div className="app-root">
        <header className="app-header">
          <div className="brand">
            <div className="logo">Ev</div>
            <div>
              <h1>Evallo HRMS</h1>
              <p className="tag">People data, made simple</p>
            </div>
          </div>

          <nav className="small-nav" aria-hidden>
            <button
              className={tab === "login" ? "tab active" : "tab"}
              onClick={() => setTab("login")}
            >
              Sign in
            </button>
            <button
              className={tab === "register" ? "tab active" : "tab"}
              onClick={() => setTab("register")}
            >
              Create org
            </button>
          </nav>
        </header>

        <main className="auth-area">
          <div className="auth-card" role="region" aria-label="Authentication">
            <div className="auth-left">
              <h2>{tab === "login" ? "Welcome back" : "Start your organisation"}</h2>
              <p className="muted">
                {tab === "login"
                  ? "Sign in to access your dashboard and company data."
                  : "Create an organisation account and an admin user."}
              </p>

              <ul className="benefits">
                <li>Team & role management</li>
                <li>People directory & attendance</li>
                <li>Simple integrations (payroll, email)</li>
              </ul>

              <div className="accent" aria-hidden />
            </div>

            <div className="auth-right">
              <div className="tabs">
                <button
                  className={tab === "login" ? "tab active" : "tab"}
                  onClick={() => setTab("login")}
                  aria-pressed={tab === "login"}
                >
                  Sign in
                </button>
                <button
                  className={tab === "register" ? "tab active" : "tab"}
                  onClick={() => setTab("register")}
                  aria-pressed={tab === "register"}
                >
                  Register org
                </button>
              </div>

              <div className="form-area">
                {tab === "login" ? (
                  <Login onLogin={handleLogin} />
                ) : (
                  <RegisterOrg onLogin={handleLogin} />
                )}
              </div>

              <div className="helper">
                <span>Need help?</span>
                <a href="#">Contact support</a>
              </div>
            </div>
          </div>

          <footer className="app-footer">
            <small>© {new Date().getFullYear()} Evallo — Built with ❤️</small>
          </footer>
        </main>
      </div>
    );
  }

  return <Dashboard onLogout={handleLogout} />;
}
