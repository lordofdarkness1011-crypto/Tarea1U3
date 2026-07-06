import { Routes, Route, Navigate, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './components/Login.jsx';
import Dashboard from './components/Dashboard.jsx';
import Orders from './components/Orders.jsx';

// Configurar URL base de axios
axios.defaults.baseURL = 'http://localhost:3000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  const handleLogin = (userData, jwtToken) => {
    setToken(jwtToken);
    setUser(userData);
    localStorage.setItem('token', jwtToken);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = async () => {
    try {
      if (token) {
        await axios.post('/auth/logout');
      }
    } catch (error) {
      console.error('Error al cerrar sesión en el servidor', error);
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/');
    }
  };

  return (
    <>
      <nav className="navbar fade-in">
        <h2>Distribuidas Exam</h2>
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <Link to="/dashboard" className="btn btn-nav">Productos</Link>
            <Link to="/orders" className="btn btn-nav">Mis Órdenes</Link>
            
            <div style={{ textAlign: 'right', fontSize: '0.9rem', marginLeft: '1rem' }}>
              <strong>{user.name}</strong> ({user.role})<br/>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.email}</span>
            </div>
            <button onClick={handleLogout} className="btn btn-danger">Cerrar Sesión</button>
          </div>
        )}
      </nav>

      <main className="main-content fade-in">
        <Routes>
          <Route 
            path="/" 
            element={token ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} 
          />
          <Route 
            path="/dashboard" 
            element={token ? <Dashboard /> : <Navigate to="/" />} 
          />
          <Route 
            path="/orders" 
            element={token ? <Orders /> : <Navigate to="/" />} 
          />
        </Routes>
      </main>
    </>
  );
}

export default App;
