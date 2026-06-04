import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { KeyRound, Mail, Gift, User, Phone, ArrowRight } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    
    try {
      await register(email, password, fullName, phone);
      alert("Registration successful! Please sign in with your credentials.");
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-cream-light relative overflow-hidden">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-burgundy/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />

      <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-gold-champagne/30 shadow-luxury space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center space-x-2 text-burgundy mb-2">
            <Gift className="h-6 w-6" />
            <span className="font-serif text-lg font-bold tracking-widest uppercase">Celebration Box</span>
          </Link>
          <h2 className="text-2xl font-serif font-bold text-charcoal">Create Account</h2>
          <p className="text-xs text-gray-400 font-light">Join Celebration Box to curate and order bespoke luxury gift boxes.</p>
        </div>

        {error && (
          <div className="text-xs text-burgundy font-medium bg-burgundy/10 p-3 rounded-xl border border-burgundy/10 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Full Name</label>
            <div className="relative bg-white border border-gold-champagne rounded-xl flex items-center px-3.5 py-3">
              <input
                type="text"
                placeholder="Elena Gilbert"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full text-xs outline-none bg-transparent"
                required
              />
              <User className="h-4 w-4 text-gray-400" />
            </div>
          </div>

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
            <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Phone Number</label>
            <div className="relative bg-white border border-gold-champagne rounded-xl flex items-center px-3.5 py-3">
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full text-xs outline-none bg-transparent"
              />
              <Phone className="h-4 w-4 text-gray-400" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Password</label>
            <div className="relative bg-white border border-gold-champagne rounded-xl flex items-center px-3.5 py-3">
              <input
                type="password"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-xs outline-none bg-transparent"
                minLength="6"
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
            <span>{submitting ? 'Registering...' : 'Register'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="text-center pt-2 text-xs text-gray-500 font-light border-t border-gold-champagne/15">
          Already have an account?{' '}
          <Link to="/login" className="text-gold-rose font-semibold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
