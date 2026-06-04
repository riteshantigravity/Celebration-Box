import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { wishlistApi } from '../utils/api';

export default function WishlistButton({ productId, className = '' }) {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setSaved(false);
      return;
    }
    wishlistApi.list()
      .then((res) => {
        setSaved(res.data.some((item) => item.product_id === productId));
      })
      .catch(() => setSaved(false));
  }, [token, productId]);

  const toggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!token) {
      navigate('/login');
      return;
    }
    setLoading(true);
    try {
      if (saved) {
        await wishlistApi.remove(productId);
        setSaved(false);
      } else {
        await wishlistApi.add(productId);
        setSaved(true);
      }
    } catch (err) {
      console.error('Wishlist error', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      title={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      className={`p-2 rounded-full border transition-all ${
        saved
          ? 'bg-burgundy border-burgundy text-white'
          : 'bg-white/90 border-gold-champagne/40 text-burgundy hover:bg-burgundy hover:text-white'
      } ${className}`}
    >
      <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
    </button>
  );
}
