import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { KeyRound, Mail, Gift, ArrowRight } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, token, role, loading } = useAuth();

  useEffect(() => {
    if (!loading && token && role === 'admin') {
      navigate('/', { replace: true });
    }
  }, [loading, token, role, navigate]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const redirectParam = searchParams.get('redirect') || '/';
  const redirectPath = redirectParam.startsWith('/') ? redirectParam : `/${redirectParam}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    
    try {
      await login(email, password);
      navigate(redirectPath);
    } catch (err) {
      setError("Incorrect email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-cream-light relative overflow-hidden">
      {/* Background ambient bubble */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-burgundy/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />

      <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-gold-champagne/30 shadow-luxury space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center space-x-2 text-burgundy mb-2">
            <Gift className="h-6 w-6" />
            <span className="font-serif text-lg font-bold tracking-widest uppercase">Celebration Box</span>
          </Link>
          <h2 className="text-2xl font-serif font-bold text-charcoal">Welcome Back</h2>
          <p className="text-xs text-gray-400 font-light">Sign in to track orders, manage custom hampers, and checkout quickly.</p>
        </div>

        {error && (
          <div className="text-xs text-burgundy font-medium bg-burgundy/10 p-3 rounded-xl border border-burgundy/10 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Email Address</label>
            <div className="relative bg-white border border-gold-champagne rounded-xl flex items-center px-3.5 py-3">
              <input
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-xs outline-none bg-transparent"
                required
              />
              <Mail className="h-4 w-4 text-gray-400" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Password</label>
            <div className="relative bg-white border border-gold-champagne rounded-xl flex items-center px-3.5 py-3">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-xs outline-none bg-transparent"
                required
              />
              <KeyRound className="h-4 w-4 text-gray-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-3.5 rounded-xl flex items-center justify-center space-x-2 shadow-luxury transition-all duration-200"
          >
            <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="text-center pt-2 text-xs text-gray-500 font-light border-t border-gold-champagne/15">
          Don't have an account?{' '}
          <Link to="/register" className="text-gold-rose font-semibold hover:underline">
            Register Here
          </Link>
        </div>
      </div>
    </div>
  );
}
