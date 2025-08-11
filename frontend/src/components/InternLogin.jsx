
import { useState } from 'react';
import { authApi } from '../utils/api';
import { useNavigate, Link } from 'react-router-dom';

function InternLogin({ setUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage('Please enter a valid email address');
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setMessage('Password must be at least 6 characters long');
      setIsLoading(false);
      return;
    }

    try {
      const response = await authApi.post('/auth/login/intern', {
        email,
        password,
      });
      localStorage.setItem('token', response.data.token);
      setUser({ userId: response.data.userId, role: response.data.role });
      navigate('/intern');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-mesh relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-success-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-40 left-40 w-60 h-60 bg-warning-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{animationDelay: '4s'}}></div>
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="card-glass max-w-md w-full p-10 transform transition-all hover:shadow-2xl animate-bounce-in">
          {/* Enhanced Header */}
          <div className="text-center mb-10">
            <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow animate-pulse-slow">
              <span className="text-white text-4xl animate-float">👨‍🎓</span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-3 animate-slide-up">Welcome Back</h2>
            <p className="text-gray-600 text-lg animate-slide-up" style={{animationDelay: '0.2s'}}>Sign in to access your workspace</p>
          </div>

          {/* Enhanced Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="input-field-floating animate-slide-up" style={{animationDelay: '0.4s'}}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="peer"
                required
                pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
                placeholder=" "
                disabled={isLoading}
              />
              <label>
                Email Address
              </label>
            </div>

            <div className="input-field-floating animate-slide-up" style={{animationDelay: '0.6s'}}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="peer"
                required
                minLength="6"
                placeholder=" "
                disabled={isLoading}
              />
              <label>
                Password
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full flex items-center justify-center space-x-3 animate-slide-up glow-effect"
              style={{animationDelay: '0.8s'}}
            >
              {isLoading ? (
                <>
                  <div className="loading-spinner w-6 h-6"></div>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span className="text-xl">🔐</span>
                  <span>Sign In</span>
                </>
              )}
            </button>

            {message && (
              <div className={`alert ${message.includes('failed') || message.includes('Error') ? 'alert-danger' : 'alert-info'} animate-slide-in`}>
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{message.includes('failed') || message.includes('Error') ? '❌' : 'ℹ️'}</span>
                  <span>{message}</span>
                </div>
              </div>
            )}
          </form>

          {/* Enhanced Footer */}
          <div className="mt-10 text-center animate-slide-up" style={{animationDelay: '1s'}}>
            <p className="text-sm text-gray-600 mb-6">
              Don't have an account?{' '}
              <Link to="/intern/register" className="text-primary-600 font-medium hover:underline hover:text-primary-800 transition duration-300">
                Register here
              </Link>
            </p>
            
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-2xl border border-gray-200">
              <p className="text-sm text-gray-600 mb-3 font-medium">🔒 Secure Access</p>
              <div className="flex items-center justify-center space-x-6 text-xs text-gray-500">
                <span className="animate-pulse-slow">🔐 Encrypted</span>
                <span className="animate-pulse-slow" style={{animationDelay: '0.5s'}}>🛡️ Protected</span>
                <span className="animate-pulse-slow" style={{animationDelay: '1s'}}>⚡ Fast</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InternLogin;
