import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Gift, ShoppingCart, Sparkles } from 'lucide-react';
import WishlistButton from './WishlistButton';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';

export default function GiftCard({ product, variant = 'default' }) {
  const { addToCart } = useCart();
  const discountPercent = product.discount_price
    ? Math.round(((product.price - product.discount_price) / product.price) * 100)
    : 0;

  const isPremium = variant === 'premium';

  const cardClass = isPremium
    ? 'bg-white/85 backdrop-blur-md rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 border border-white/50 flex flex-col h-full group'
    : 'bg-white rounded-2xl overflow-hidden shadow-luxury hover:shadow-luxury-lg transition-all duration-300 border border-gold-champagne/20 flex flex-col h-full group';

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product.id, 1);
  };

  return (
    <motion.div whileHover={{ y: -8 }} transition={{ duration: 0.3 }} className={cardClass}>
      <Link
        to={`/products/${product.slug}`}
        className="relative block pt-[100%] overflow-hidden bg-rose-50/50 flex-shrink-0"
      >
        {discountPercent > 0 && (
          <span className="absolute top-3 left-3 z-10 bg-burgundy text-white text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full shadow-md">
            Save {discountPercent}%
          </span>
        )}

        {product.is_customizable && (
          <div
            className="absolute top-3 right-3 z-10 bg-white/90 backdrop-blur-md text-pink-600 text-[10px] px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 border border-pink-200"
            title="You can personalize this gift"
          >
            <Sparkles size={14} className="shrink-0" />
            <span className="font-semibold uppercase tracking-wide">Customizable</span>
          </div>
        )}

        <div className="absolute bottom-3 right-3 z-10">
          <WishlistButton productId={product.id} />
        </div>

        <img
          src={product.image_url || 'https://placehold.co/800x800/800020/ffffff?text=Luxury+Hamper'}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/800x800/800020/ffffff?text=Luxury+Hamper';
          }}
        />

        <div className="absolute inset-0 bg-burgundy/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </Link>

      <div className="p-6 flex flex-col flex-grow">
        <span className="text-[10px] uppercase font-semibold text-gold-rose tracking-wider mb-1.5 block">
          {product.type === 'addon' ? 'Hamper add-on' : 'Gift package'}
        </span>

        <h3 className="font-serif text-lg font-semibold text-charcoal group-hover:text-burgundy transition-colors duration-250 leading-tight mb-2 line-clamp-1">
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h3>

        <p className="text-[11px] text-gray-500 font-light leading-relaxed mb-4 line-clamp-3">
          {product.description}
        </p>

        <div className="mt-auto flex items-end justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              {product.discount_price ? (
                <>
                  <span className="text-lg font-bold text-burgundy">₹{product.discount_price}</span>
                  <span className="text-xs text-gray-400 line-through">₹{product.price}</span>
                </>
              ) : (
                <span className="text-lg font-bold text-burgundy">₹{product.price}</span>
              )}
            </div>
            <div className="flex items-center space-x-1 text-gold text-xs">
              <Star className="h-3 w-3 fill-current" />
              <span className="font-semibold text-charcoal">4.8</span>
              <span className="text-gray-400 text-[10px]">(24 reviews)</span>
            </div>
          </div>

          {product.is_customizable ? (
            <Link
              to={`/customizer?base=${product.slug}`}
              className="bg-gradient-to-r from-pink-500 to-rose-500 text-white p-2.5 rounded-full transition-all duration-200 shadow-md hover:shadow-lg"
              title="Customize this gift"
            >
              <Sparkles className="h-4 w-4" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="bg-gold hover:bg-burgundy hover:text-white text-charcoal p-2.5 rounded-full transition-all duration-200 shadow-sm"
              title="Add to cart"
            >
              <ShoppingCart className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
