import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Classifier from './components/Classifier';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  return (
    <div className="app-container" style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '2rem',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '3rem',
        padding: '1rem 0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem'
          }}>🤖</div>
          <h1 style={{ margin: 0, fontSize: '2rem' }}>NewsWise AI</h1>
        </div>
        {isAuthenticated && (
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        )}
      </header>

      <main style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
        <div className="glass-panel animate-fade-in" style={{
          width: '100%',
          maxWidth: isAuthenticated ? '1000px' : '450px',
          padding: '2.5rem',
          alignSelf: 'flex-start'
        }}>
          {isAuthenticated ? (
            <Classifier />
          ) : (
            <Login onLogin={handleLogin} />
          )}
        </div>
      </main>

      <footer style={{
        textAlign: 'center',
        marginTop: '3rem',
        color: 'var(--text-muted)',
        fontSize: '0.9rem'
      }}>
        <p>&copy; {new Date().getFullYear()} NewsWise AI. Powered by Deep Learning.</p>
      </footer>
    </div>
  );
}

export default App;
