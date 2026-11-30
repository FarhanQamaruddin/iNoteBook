import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';

const Login = (props) => {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("https://inotebook-production-c38bfc5d.up.railway.app/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: credentials.email, password: credentials.password }),
      });
      const json = await response.json();
      console.log(json);
      if (json.success) {
        // Save the auth token and redirect
        localStorage.setItem('token', json.authToken);
        props.showAlert("Logged in successfully", "success");
        navigate("/");
      } else {
        props.showAlert("Invalid credentials", "danger");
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
          <span className="nb-auth-icon"><i className="fa-solid fa-right-to-bracket"></i></span>
          <h2>Welcome back</h2>
          <p>Log in to open your notebook.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email address</label>
            <div className="nb-field">
              <i className="fa-solid fa-envelope"></i>
              <input type="email" className="form-control" id="email" value={credentials.email} onChange={onChange} aria-describedby="emailHelp" name="email" autoComplete="email" placeholder="you@example.com" required />
            </div>
            <div id="emailHelp" className="form-text">We'll never share your email with anyone else.</div>
          </div>

          <div className="mb-3">
            <label htmlFor="exampleInputPassword1" className="form-label">Password</label>
            <div className="nb-field">
              <i className="fa-solid fa-lock"></i>
              <input type={showPassword ? "text" : "password"} className="form-control" id="exampleInputPassword1" value={credentials.password} onChange={onChange} name="password" autoComplete="current-password" placeholder="Your password" required />
              <button type="button" className="nb-eye" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary nb-block" disabled={loading}>
            {loading ? <><span className="nb-spinner"></span> Signing in…</> : 'Log in'}
          </button>
        </form>

        <p className="nb-auth-foot">New here? <Link to="/signup">Create an account</Link></p>
      </div>
    </div>
  )
}

export default Login
