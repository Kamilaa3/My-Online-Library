import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Header.css';

function Header() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/">Home</Link>
        <span className="header-title">Online Library Manager</span>

        <nav className="header-nav">
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              
              {!isAdmin && (
                <Link to="/assistant" style={{ marginRight: '15px' }}>AI Assistant</Link>
              )}
              
              {isAdmin && (
                <Link to="/admin" style={{ marginRight: '15px' }}>Admin</Link>
              )}

              <span className="header-user">Logged in as: {user.role}</span>
              <button onClick={logout} className="header-button">Logout</button>
            </div>
          ) : (
            <>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;