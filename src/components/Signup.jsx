import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';

const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

const strengthOf = (p) => {
  let s = 0;
  if (p.length >= 5) s++;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
  return s;
};

const Signup = (props) => {
  const [credentials, setCredentials] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const mismatch = credentials.confirmPassword !== "" && credentials.password !== credentials.confirmPassword;
  const level = credentials.password ? strengthOf(credentials.password) : -1;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (credentials.password !== credentials.confirmPassword) {
      props.showAlert("Passwords do not match", "danger");
      return;
    }
    setLoading(true);
    try {
        const response = await fetch("https://inotebook-production-c38bfc5d.up.railway.app/api/auth/createuser", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: credentials.name, email: credentials.email, password: credentials.password }),
      });
      const json = await response.json();
      console.log(json);
      if (json.success) {
        // Save the auth token and redirect
        localStorage.setItem('token', json.authToken);
        navigate("/");
        props.showAlert("Account created successfully", "success");
      } else {
        props.showAlert("This email is already exist!", "danger");
      }
    } catch (error) {
      props.showAlert("Can't reach the server. Is the backend running?", "danger");
    } finally {
      setLoading(false);
    }
  };

  const onChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  }

  return (
    <div className="nb-auth">
      <div className="nb-auth-card">
        <div className="nb-auth-head">
          <span className="nb-auth-icon"><i className="fa-solid fa-user-plus"></i></span>
          <h2>Create your account</h2>
          <p>Start capturing ideas in seconds.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="name" className="form-label">Name</label>
            <div className="nb-field">
              <i className="fa-solid fa-user"></i>
              <input type="text" className="form-control" id="name" name='name' onChange={onChange} placeholder="Your full name" autoComplete="name" required />
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email address</label>
            <div className="nb-field">
              <i className="fa-solid fa-envelope"></i>
              <input type="email" className="form-control" id="email" name='email' onChange={onChange} aria-describedby="emailHelp" placeholder="you@example.com" autoComplete="email" required />
            </div>
            <div id="emailHelp" className="form-text">We'll never share your email with anyone else.</div>
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <div className="nb-field">
              <i className="fa-solid fa-lock"></i>
              <input type={showPassword ? "text" : "password"} className="form-control" id="password" name='password' onChange={onChange} minLength={5} placeholder="At least 5 characters" autoComplete="new-password" required />
              <button type="button" className="nb-eye" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {level >= 0 && (
              <>
                <div className="nb-strength" data-level={level}><span></span><span></span><span></span><span></span></div>
                <div className="form-text">Strength: {STRENGTH_LABELS[level]}</div>
              </>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="confirm-password" className="form-label">Confirm Password</label>
            <div className="nb-field">
              <i className="fa-solid fa-shield-halved"></i>
              <input type={showPassword ? "text" : "password"} className={`form-control ${mismatch ? 'is-invalid' : ''}`} id="confirm-password" name='confirmPassword' onChange={onChange} minLength={5} placeholder="Repeat your password" autoComplete="new-password" required />
            </div>
            {mismatch && <div className="nb-error">Passwords don't match yet.</div>}
          </div>

          <button type="submit" className="btn btn-primary nb-block" disabled={loading}>
            {loading ? <><span className="nb-spinner"></span> Creating account…</> : 'Create account'}
          </button>
        </form>

        <p className="nb-auth-foot">Already have an account? <Link to="/login">Log in</Link></p>
      </div>
    </div>
  )
}

export default Signup
