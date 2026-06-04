import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { couponsApi } from '../utils/api';
import { Trash2, Plus, Minus, Tag, ArrowRight, ShoppingBag, Gift } from 'lucide-react';

export default function Cart() {
  const navigate = useNavigate();
  const { 
    cartItems, 
    loading, 
    appliedCoupon, 
    calculateItemPrice, 
    getSubtotal, 
    getDiscount, 
    getTotal, 
    updateQuantity, 
    removeFromCart, 
    applyCoupon, 
    removeCoupon 
  } = useCart();
  
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!couponCode.trim()) return;

    try {
      const res = await couponsApi.validate(couponCode.trim(), getSubtotal());
      const coupon = res.data;
      applyCoupon(coupon.code, [coupon]);
      setCouponSuccess(`Coupon "${coupon.code}" applied! Save ${coupon.discount_percentage}% (up to ₹${coupon.max_discount || 'unlimited'})`);
      setCouponCode('');
    } catch (err) {
      const detail = err.response?.data?.detail;
      setCouponError(typeof detail === 'string' ? detail : 'Invalid coupon code.');
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setCouponSuccess('');
    setCouponError('');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex justify-center items-center">
        <div className="h-10 w-10 border-4 border-burgundy border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <ShoppingBag className="h-16 w-16 text-gold-rose mx-auto opacity-50" />
        <h2 className="font-serif text-2xl font-semibold text-charcoal">Your Shopping Cart is Empty</h2>
        <p className="text-xs text-gray-500 font-light max-w-sm mx-auto">Fill it with premium milestone hampers and custom surprise gift boxes to spread joy!</p>
        <Link to="/shop" className="inline-block bg-burgundy hover:bg-burgundy-accent text-white px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-widest shadow-md">
          Shop Our Hampers
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <h1 className="text-3xl font-bold text-charcoal">Your Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left List Table (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {cartItems.map((item) => {
            const price = calculateItemPrice(item);
            const details = item.customization_details;
            
            return (
              <div key={item.id} className="bg-white rounded-2xl p-5 border border-gold-champagne/15 shadow-luxury flex flex-col sm:flex-row items-start sm:items-center gap-4">
                
                {/* Product Photo */}
                <div className="h-20 w-20 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 border border-gold-champagne/20">
                  <img
                    src={item.product.image_url || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=200'}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Details info */}
                <div className="flex-grow space-y-1">
                  <h3 className="font-semibold text-sm text-charcoal hover:text-burgundy transition-colors duration-150">
                    <Link to={`/products/${item.product.slug}`}>{item.product.name}</Link>
                  </h3>
                  
                  {/* Render customization elements list */}
                  {item.product.is_customizable && details && (
                    <div className="text-[10px] text-gray-400 space-y-0.5">
                      {details.packaging && (
                        <div><span className="font-medium text-charcoal/70">Wrap style:</span> {details.packaging.name}</div>
                      )}
                      {details.ribbon && (
                        <div><span className="font-medium text-charcoal/70">Ribbon:</span> {details.ribbon.name}</div>
                      )}
                      {details.card && (
                        <div><span className="font-medium text-charcoal/70">Greeting card:</span> {details.card.name}</div>
                      )}
                      {details.personalNote && (
                        <div className="truncate max-w-[250px]"><span className="font-medium text-charcoal/70">Message:</span> "{details.personalNote}"</div>
                      )}
                      {details.photoUrl && (
                        <div className="text-green-600">✓ Polaroid print attached</div>
                      )}
                      {details.addons && details.addons.length > 0 && (
                        <div>
                          <span className="font-medium text-charcoal/70">Fillings:</span> {details.addons.map(a => a.name).join(', ')}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Date selection display */}
                  {details?.deliveryDate && (
                    <div className="text-[10px] font-semibold text-gold-rose">Delivery date: {details.deliveryDate}</div>
                  )}
                </div>

                {/* Right controls */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                  
                  {/* Quantity selector */}
                  <div className="flex items-center border border-gold-champagne/45 rounded-lg bg-gray-50 overflow-hidden w-24">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="px-2.5 py-1.5 hover:bg-gray-150 text-charcoal font-bold text-xs"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="flex-grow text-center text-xs font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="px-2.5 py-1.5 hover:bg-gray-150 text-charcoal font-bold text-xs"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Subtotal price */}
                  <div className="text-right w-24">
                    <span className="text-sm font-bold text-burgundy block">₹{price * item.quantity}</span>
                    <span className="text-[9px] text-gray-400">₹{price} each</span>
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-gray-400 hover:text-burgundy p-1"
                    title="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                </div>

              </div>
            );
          })}
        </div>

        {/* Right Summary Column (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-gold-champagne/30 rounded-2xl p-6 shadow-luxury space-y-6">
          <h2 className="font-serif text-lg font-bold text-charcoal border-b border-gold-champagne/15 pb-3">Order Summary</h2>

          {/* Totals list */}
          <div className="space-y-3.5 text-xs text-charcoal font-medium">
            <div className="flex justify-between">
              <span className="text-gray-400 font-light">Subtotal</span>
              <span>₹{getSubtotal()}</span>
            </div>
            
            {appliedCoupon && (
              <div className="flex justify-between text-green-600">
                <span className="font-light">Coupon Discount ({appliedCoupon.code})</span>
                <span>-₹{getDiscount()}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-gray-400 font-light">Shipping Fee</span>
              <span className="text-green-600 uppercase font-semibold">Free</span>
            </div>
            
            <div className="border-t border-gold-champagne/15 pt-3.5 flex justify-between items-end">
              <span className="text-sm font-bold text-charcoal">Total Amount</span>
              <span className="text-2xl font-bold text-burgundy">₹{getTotal()}</span>
            </div>
          </div>

          {/* Coupon inputs */}
          <div className="border-t border-gold-champagne/15 pt-4 space-y-3">
            <h3 className="text-xs font-semibold text-charcoal/70 flex items-center gap-1.5">
              <Tag className="h-4 w-4 text-gold-rose" /> Apply Promotional Coupon
            </h3>
            
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 text-green-700 px-3.5 py-2 rounded-xl text-xs">
                <span className="font-semibold">{appliedCoupon.code} Applied</span>
                <button onClick={handleRemoveCoupon} className="text-xs font-bold underline hover:text-green-900">Remove</button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="WELCOME10"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="bg-cream-light border border-gold-champagne rounded-xl px-3 py-2 text-xs outline-none focus:border-burgundy flex-grow uppercase font-semibold"
                />
                <button type="submit" className="bg-charcoal hover:bg-charcoal-light text-white text-xs font-semibold px-4 rounded-xl transition-colors duration-200">
                  Apply
                </button>
              </form>
            )}

            {couponError && <p className="text-[10px] text-burgundy font-medium">{couponError}</p>}
            {couponSuccess && <p className="text-[10px] text-green-600 font-medium">{couponSuccess}</p>}
          </div>

          {/* Checkout CTA */}
          <Link
            to="/checkout"
            className="w-full bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-4 rounded-xl flex items-center justify-center space-x-2 shadow-luxury transition-all duration-200"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

      </div>
    </div>
  );
}
