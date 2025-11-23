// Login.jsx
import React, { useState, useEffect } from 'react'
import api from '../services/api'
import '../styles/login.css'

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [touched, setTouched] = useState({})
  const [msg, setMsg] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    const remembered = localStorage.getItem('rememberedEmail')
    if (remembered) setForm(f => ({ ...f, email: remembered, remember: true }))
  }, [])

  const emailValid = /^\S+@\S+\.\S+$/.test(form.email)
  const passwordValid = form.password.length >= 6
  const formValid = emailValid && passwordValid

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(s => ({ ...s, [name]: type === 'checkbox' ? checked : value }))
    setMsg('')
  }

  const handleBlur = (e) => setTouched(t => ({ ...t, [e.target.name]: true }))

  const submit = async (e) => {
    e.preventDefault()
    setTouched({ email: true, password: true })
    setMsg('')

    if (!formValid) {
      setMsg('Please correct the errors below.')
      return
    }

    try {
      setIsLoading(true)
      const res = await api.post('/auth/login', { email: form.email, password: form.password })
      localStorage.setItem('token', res.data.token)
      if (form.remember) localStorage.setItem('rememberedEmail', form.email)
      else localStorage.removeItem('rememberedEmail')
      onLogin()
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Unable to sign in — please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSocial = provider => setMsg(`${provider} login is not configured in this demo.`)

  return (
    <div className="login-root">
      <div className="login-card" role="region" aria-labelledby="login-title">
        <div className="brand">
          <div className="logo" aria-hidden>LP</div>
          <div>
            <h2 id="login-title">Welcome back</h2>
            <p className="muted">Sign in to continue to your dashboard</p>
          </div>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={touched.email && !emailValid}
              aria-describedby={touched.email && !emailValid ? 'email-err' : undefined}
              placeholder="you@example.com"
              autoComplete="email"
            />
            {touched.email && !emailValid && (
              <div id="email-err" className="error">Please provide a valid email address.</div>
            )}
          </div>

          <div className="field">
            <div className="label-row">
              <label htmlFor="password">Password</label>
              <button type="button" className="link-btn" onClick={() => setShowPassword(s => !s)}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={touched.password && !passwordValid}
              aria-describedby={touched.password && !passwordValid ? 'pwd-err' : undefined}
              placeholder="At least 6 characters"
              autoComplete="current-password"
            />
            {touched.password && !passwordValid && (
              <div id="pwd-err" className="error">Password must be at least 6 characters.</div>
            )}
          </div>

          <div className="row between">
            <label className="checkbox">
              <input name="remember" type="checkbox" checked={form.remember} onChange={handleChange} />
              <span>Remember me</span>
            </label>

            <a href="#" className="link-small">Forgot password?</a>
          </div>

          <button className="submit" type="submit" disabled={!formValid || isLoading}>
            {isLoading ? <span className="spinner" aria-hidden></span> : null}
            <span>{isLoading ? 'Signing in...' : 'Sign in'}</span>
          </button>

          <div className="divider">or continue with</div>

          <div className="social-grid">
            <button type="button" className="social" onClick={() => handleSocial('Google')} aria-label="Sign in with Google">Google</button>
            <button type="button" className="social" onClick={() => handleSocial('GitHub')} aria-label="Sign in with GitHub">GitHub</button>
          </div>

          <div aria-live="polite" className="msg">{msg && <span className="error">{msg}</span>}</div>

          <p className="signup">New here? <a href="#">Create an account</a></p>
        </form>
      </div>

      {/* Decorative shapes (pure SVG) */}
      <svg className="bg-shape left" width="200" height="200" viewBox="0 0 200 200" aria-hidden>
        <defs>
          <linearGradient id="g1" x1="0" x2="1">
            <stop offset="0" stopColor="#6c5ce7" />
            <stop offset="1" stopColor="#00b894" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#g1)" opacity="0.08" />
      </svg>

      <svg className="bg-shape right" width="220" height="220" viewBox="0 0 200 200" aria-hidden>
        <circle cx="100" cy="100" r="100" fill="#0984e3" opacity="0.06" />
      </svg>
    </div>
  )
}
