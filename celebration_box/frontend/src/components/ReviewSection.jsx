import React, { useState, useEffect } from 'react';
import { reviewsApi } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Star, MessageSquare, Send, Calendar } from 'lucide-react';

export default function ReviewSection({ productId }) {
  const { token, user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchReviews = async () => {
    try {
      const res = await reviewsApi.get(productId);
      setReviews(res.data);
    } catch (err) {
      console.error("Error loading reviews", err);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setError("Please login to write a review.");
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await reviewsApi.create({
        product_id: productId,
        rating,
        comment
      });
      setComment('');
      setRating(5);
      fetchReviews();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  // Helper to draw stars
  const renderStars = (count, size = "h-4 w-4", interactive = false) => {
    return (
      <div className="flex items-center space-x-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const isFilled = interactive 
            ? (hoverRating ? star <= hoverRating : star <= rating)
            : star <= count;
            
          return (
            <Star
              key={star}
              onClick={interactive ? () => setRating(star) : undefined}
              onMouseEnter={interactive ? () => setHoverRating(star) : undefined}
              onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
              className={`${size} ${interactive ? 'cursor-pointer' : ''} ${
                isFilled ? 'text-gold fill-current' : 'text-gray-300'
              } transition-colors duration-150`}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <h3 className="font-serif text-2xl font-semibold text-charcoal border-b border-gold-champagne/30 pb-4">
        Customer Reviews ({reviews.length})
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left: Review List */}
        <div className="lg:col-span-2 space-y-6 max-h-[500px] overflow-y-auto pr-2">
          {reviews.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gold-champagne/10 p-6">
              <MessageSquare className="h-8 w-8 text-gold-rose mx-auto mb-2 opacity-50" />
              <p className="text-sm text-gray-500 font-light">No reviews yet for this product. Be the first to share your thoughts!</p>
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gold-champagne/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-charcoal">{rev.user_name}</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      {renderStars(rev.rating, "h-3.5 w-3.5")}
                    </div>
                  </div>
                  <div className="flex items-center text-[10px] text-gray-400 space-x-1">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(rev.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <p className="text-xs text-gray-600 font-light leading-relaxed">{rev.comment}</p>
              </div>
            ))
          )}
        </div>

        {/* Right: Submit Review Form */}
        <div className="bg-cream-dark/40 rounded-2xl p-6 border border-gold-champagne/20 space-y-4">
          <h4 className="font-serif text-lg font-semibold text-charcoal">Write a Review</h4>
          
          {token ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="text-xs text-burgundy font-medium bg-burgundy/10 p-2.5 rounded-lg">{error}</div>}
              
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-charcoal/70">Rating</label>
                {renderStars(5, "h-6 w-6", true)}
              </div>
              
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-charcoal/70">Review Comments</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience (packaging quality, scents, selection)..."
                  className="w-full text-xs p-3 rounded-xl border border-gold-champagne/30 focus:border-burgundy outline-none min-h-[100px] bg-white"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-wider py-3 rounded-xl flex items-center justify-center space-x-2 shadow-sm transition-all duration-200"
              >
                <span>{submitting ? 'Submitting...' : 'Post Review'}</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <div className="text-center py-6">
              <p className="text-xs text-gray-500 font-light mb-4">Please login to write a review and rate this product.</p>
              <a
                href="/login"
                className="inline-block bg-burgundy text-white text-xs font-semibold uppercase tracking-wider px-6 py-2.5 rounded-full"
              >
                Sign In
              </a>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
