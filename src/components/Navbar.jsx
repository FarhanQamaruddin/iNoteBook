import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getTheme, applyTheme } from '../utils/noteMeta';

const Navbar = () => {
    let navigate = useNavigate();
    const location = useLocation();
    const [theme, setTheme] = useState(getTheme());

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate("/login");
    }

    const toggleTheme = () => {
        const next = theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        setTheme(next);
    }

    return (
        <nav className="navbar navbar-expand-lg navbar-dark nb-navbar">
            <div className="container-fluid">
                <Link className="navbar-brand" to="/">
                    <span className="nb-logo"><i className="fa-solid fa-book-open"></i></span>
                    iNoteBook
                </Link>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarSupportedContent">
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        <li className="nav-item">
                            <Link className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} aria-current="page" to="/">Home</Link>
                        </li>
                        <li className="nav-item">
                            <Link className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`} to="/about">About</Link>
                        </li>
                    </ul>
                    <div className="nb-nav-right">
                        <button type="button" className="nb-icon-btn" onClick={toggleTheme} title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-label="Toggle dark mode">
                            <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
                        </button>
                        {!localStorage.getItem('token') ? (
                            <>
                                <Link className="nb-btn-nav nb-btn-ghost" to="/login" role="button">Login</Link>
                                <Link className="nb-btn-nav nb-btn-solid" to="/signup" role="button">Sign Up</Link>
                            </>
                        ) : (
                            <button type="button" className="nb-btn-nav nb-btn-solid" role="button" onClick={handleLogout}>
                                <i className="fa-solid fa-right-from-bracket"></i> Logout
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}

export default Navbar
