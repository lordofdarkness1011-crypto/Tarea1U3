import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { useState } from 'react';

function Login({ onLogin }) {
  const [error, setError] = useState('');
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await axios.post('/auth/google', {
        idToken: credentialResponse.credential
      });
      const { user, token } = res.data.data;
      onLogin(user, token);
    } catch (err) {
      setError('Fallo la autenticación en el servidor con Google');
    }
  };

  const handleManualAuth = async (e) => {
    e.preventDefault();
    try {
      if (mode === 'login') {
        const res = await axios.post('/auth/login_manual', { email, password });
        onLogin(res.data.data.user, res.data.data.token);
      } else {
        const res = await axios.post('/auth/register', { email, password, name, role: 'Customer' });
        onLogin(res.data.data.user, res.data.data.token);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error en la autenticación');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card glass-panel fade-in">
        <h2>{mode === 'login' ? 'Iniciar Sesión' : 'Registrarse'}</h2>
        
        {error && <div style={{ color: '#ef4444', marginBottom: '1rem' }}>{error}</div>}

        <form onSubmit={handleManualAuth} style={{ marginBottom: '1rem' }}>
          {mode === 'register' && (
            <div className="form-group">
              <input type="text" placeholder="Nombre completo" required value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}
          <div className="form-group">
            <input type="email" placeholder="Correo electrónico" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <input type="password" placeholder="Contraseña" required value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '10px' }}>
            {mode === 'login' ? 'Ingresar' : 'Registrar Cuenta'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginBottom: '1rem', cursor: 'pointer', color: '#3b82f6' }} 
           onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? '¿No tienes cuenta? Regístrate aquí' : '¿Ya tienes cuenta? Inicia sesión'}
        </p>

        <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '1.5rem 0' }} />
        
        <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '1rem' }}>O utiliza Google:</p>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError('Error al autenticar con Google')}
            theme="filled_black"
            shape="pill"
          />
        </div>
      </div>
    </div>
  );
}

export default Login;
