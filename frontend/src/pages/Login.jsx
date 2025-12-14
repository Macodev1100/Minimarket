
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(username, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm bg-white p-8 rounded-2xl shadow border border-gray-100">
        <div className="mb-8 text-center">
          <span className="text-4xl select-none">🏪</span>
          <h1 className="text-2xl font-bold text-gray-800 mt-2 mb-1 tracking-tight">Minimarket</h1>
          <p className="text-gray-400 text-sm">Sistema de Gestión</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-500 px-3 py-2 rounded text-sm text-left mb-2">
              {error}
            </div>
          )}
          <div>
            <label className="block text-gray-600 font-medium mb-1">Usuario</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 rounded border border-gray-200 focus:ring-2 focus:ring-gray-300 focus:outline-none text-base bg-gray-50 placeholder-gray-300 transition"
              placeholder="Ingrese su usuario"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-gray-600 font-medium mb-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded border border-gray-200 focus:ring-2 focus:ring-gray-300 focus:outline-none text-base bg-gray-50 placeholder-gray-300 transition"
              placeholder="Ingrese su contraseña"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gray-800 hover:bg-black text-white font-semibold py-2 rounded transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>
        <div className="mt-8 p-3 bg-gray-50 rounded text-xs text-gray-500 border border-gray-100">
          <div className="mb-1 font-semibold">Usuarios de prueba:</div>
          <div>👑 <b>Admin:</b> admin / admin123</div>
          <div>💳 <b>Cajero:</b> cajero / cajero123</div>
        </div>
      </div>
    </div>
  );
};

export default Login;
