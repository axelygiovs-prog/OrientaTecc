import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './pages/Home';
import Chat from './pages/Chat';
import TestVocacional from './pages/TestVocacional';
import Dashboard from './pages/Dashboard';
import './App.css';

function App() {
  const [theme, setTheme] = useState('light');

  // Recuperar tema preferido
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return (
    <BrowserRouter>
      <div className="app-container">
        <nav className="navbar">
          <Link to="/" className="navbar-brand">
            <span role="img" aria-label="grad">🎓</span> OrientaTec
          </Link>
          
          <div className="navbar-links">
            <Link to="/chat" className="nav-link">Chatbot</Link>
            <Link to="/test" className="nav-link">Test Vocacional</Link>
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
            <button onClick={toggleTheme} className="theme-toggle" aria-label="Alternar tema">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/test" element={<TestVocacional />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
