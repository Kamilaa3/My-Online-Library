import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';
import booksImg from "../assets/books.png";

function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/library', { replace: true });
    }
  }, [user, navigate]);

  return (
    <div className="home-container">
      <div className="blue-stripe"></div>
      
      <div className="home-content">
        <div className="home-visual">
          <img src={booksImg} alt="Books" className="book-icon" />
        </div>

        <div className="home-text">
          <h1 className="home-title">eBook Library</h1>
          <p className="home-subtitle">Manage your library easily and efficiently. Explore books, track records, and more.</p>
          
          <div className="home-actions">
            <Link to="/register" className="register-now-button">
              Register Now
            </Link>
          </div>
        </div>
      </div>
      
     
    </div>
  );
}

export default Home;
