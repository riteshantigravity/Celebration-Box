import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ordersApi, paymentsApi } from '../utils/api';
import { MapPin, Phone, CreditCard, Landmark, CheckCircle, Plus, Calendar, ShieldCheck, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Checkout() {
  const navigate = useNavigate();
  const { addresses, addAddress, token } = useAuth();
  const { cartItems, getSubtotal, getDiscount, getTotal, appliedCoupon, clearCart } = useCart();

  // Redirect if not signed in or cart is empty
  useEffect(() => {
    if (!token) {
      navigate('/login?redirect=checkout');
    } else if (cartItems.length === 0 && !orderSuccessDetails) {
      navigate('/cart');
    }
  }, [token, cartItems]);

  // UI state
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || null);
  const [paymentMethod, setPaymentMethod] = useState('stripe'); // stripe, razorpay, cod
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [addressValidationError, setAddressValidationError] = useState('');
  const [paymentValidationError, setPaymentValidationError] = useState('');
  const [orderError, setOrderError] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  
  // New Address form state
  const [recipientName, setRecipientName] = useState('');
  const [addressPhone, setAddressPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [addressTitle, setAddressTitle] = useState('Home');

  // Success flow state
  const [orderSuccessDetails, setOrderSuccessDetails] = useState(null);
  
  // Card input mock details
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Auto select default address
  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const def = addresses.find(a => a.is_default) || addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses]);

  const handleAddNewAddress = async (e) => {
    e.preventDefault();
    try {
      const newAddr = await addAddress({
        title: addressTitle,
        recipient_name: recipientName,
        phone: addressPhone,
        address_line: addressLine,
        city,
        state,
        postal_code: postalCode
      });
      setSelectedAddressId(newAddr.id);
      setShowAddressForm(false);
      
      // Reset form fields
      setRecipientName('');
      setAddressPhone('');
      setAddressLine('');
      setCity('');
      setState('');
      setPostalCode('');
    } catch (err) {
      console.error("Address creation failed", err);
    }
  };

  const handlePlaceOrder = async () => {
    setAddressValidationError('');
    setOrderError('');
    if (!selectedAddressId) {
      setAddressValidationError("Please select a shipping address to continue.");
      return;
    }
    
    setSubmittingOrder(true);
    try {
      // 1. Create order on backend
      const orderRes = await ordersApi.create({
        address_id: selectedAddressId,
        payment_method: paymentMethod,
        coupon_code: appliedCoupon ? appliedCoupon.code : null
      });
      
      const orderData = orderRes.data;

      // 2. Handle Payment Sim
      if (paymentMethod !== 'cod') {
        // Trigger simulated card modal overlay
        setOrderSuccessDetails(orderData); // Temp save details
        setShowPaymentModal(true);
      } else {
        // Complete checkout immediately for COD
        setOrderSuccessDetails(orderData);
        await clearCart();
      }
    } catch (err) {
      console.error("Failed to place order", err);
      setOrderError(err.response?.data?.detail || "Order submission failed. Please try again.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleSimulatePaymentConfirm = async (e) => {
    e.preventDefault();
    setPaymentValidationError('');
    if (!cardNumber || !cardExpiry || !cardCvv) {
      setPaymentValidationError("Please enter your complete card credentials.");
      return;
    }
    
    // Simulate payment session checks
    try {
      // Call create-session on backend
      await paymentsApi.createSession(orderSuccessDetails.id);
      
      // Call verification confirm
      const confirmRes = await paymentsApi.verify({
        order_id: orderSuccessDetails.id,
        payment_status: 'completed',
        payment_id: `ch_mock_${Math.random().toString(36).substr(2, 9)}`
      });
      
      if (confirmRes.data.status === 'success') {
        setShowPaymentModal(false);
        await clearCart();
      } else {
        setPaymentValidationError("Simulated transaction failed. Please check inputs and try again.");
      }
    } catch (err) {
      console.error("Payment confirmation failed", err);
      setPaymentValidationError("Transaction verification error. Please try again.");
    }
  };

  // SUCCESS PAGE VIEW
  if (orderSuccessDetails) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-8">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white border border-gold-champagne/30 p-8 sm:p-12 rounded-3xl shadow-luxury space-y-6"
        >
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
          
          <div className="space-y-2">
            <h1 className="text-3xl font-serif font-bold text-charcoal">Thank You For Your Order!</h1>
            <p className="text-xs text-gray-500 font-light">Your gifting package has been successfully curated and locked for shipping.</p>
          </div>

          {/* Details receipt card */}
          <div className="bg-cream-light/60 border border-gold-champagne/25 p-6 rounded-2xl text-left space-y-4 text-xs font-medium text-charcoal/80">
            <div className="flex justify-between border-b border-gold-champagne/15 pb-3">
              <span className="text-gray-400">Order Reference</span>
              <span className="font-bold text-burgundy">{orderSuccessDetails.order_number}</span>
            </div>
            
            <div className="flex justify-between border-b border-gold-champagne/15 pb-3">
              <span className="text-gray-400">Tracking Code</span>
              <span className="font-bold">{orderSuccessDetails.tracking_code}</span>
            </div>
            
            <div className="flex justify-between border-b border-gold-champagne/15 pb-3">
              <span className="text-gray-400">Shipping Mode</span>
              <span className="capitalize text-green-600 font-semibold">{orderSuccessDetails.payment_method === 'cod' ? 'COD Delivery' : 'Prepaid Express Dispatch'}</span>
            </div>

            <div className="space-y-1 text-[11px] leading-relaxed pt-2">
              <span className="text-gray-400 font-light block">Shipping Destination</span>
              <p className="whitespace-pre-line text-charcoal font-medium">{orderSuccessDetails.shipping_address}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-burgundy text-white hover:bg-burgundy-accent text-xs font-semibold uppercase tracking-wider px-8 py-3.5 rounded-xl shadow-sm"
            >
              Go to Order History
            </button>
            <button
              onClick={() => navigate('/shop')}
              className="bg-cream-dark text-charcoal hover:bg-gold-champagne/40 text-xs font-semibold uppercase tracking-wider px-8 py-3.5 rounded-xl border border-gold-champagne/30"
            >
              Continue Gifting
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <h1 className="text-3xl font-bold text-charcoal">Checkout Securely</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Configurations: Address & Payments (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* 1. Shipping Address Selector */}
          <div className="bg-white border border-gold-champagne/30 rounded-2xl p-6 shadow-luxury space-y-4">
            {addressValidationError && (
              <div className="text-[10px] text-red-500 font-semibold bg-red-50 p-3 rounded-xl border border-red-100 animate-pulse text-center">
                {addressValidationError}
              </div>
            )}
            <div className="flex items-center justify-between border-b border-gold-champagne/15 pb-3">
              <h2 className="font-serif text-lg font-bold text-charcoal flex items-center gap-2">
                <MapPin className="h-5 w-5 text-burgundy" /> Shipping Details
              </h2>
              
              {!showAddressForm && (
                <button
                  onClick={() => setShowAddressForm(true)}
                  className="text-xs text-gold-rose font-semibold flex items-center gap-1 hover:text-burgundy"
                >
                  <Plus className="h-4 w-4" /> Add Address
                </button>
              )}
            </div>

            {/* Address list */}
            {!showAddressForm ? (
              addresses.length === 0 ? (
                <div className="text-center py-6 text-xs text-gray-500 font-light">
                  No addresses saved. Please add an address to ship your gift boxes.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((a) => (
                    <div
                      key={a.id}
                      onClick={() => setSelectedAddressId(a.id)}
                      className={`cursor-pointer border-2 rounded-xl p-4 space-y-2 transition-all duration-200 relative ${
                        selectedAddressId === a.id 
                          ? 'border-burgundy bg-burgundy/5 shadow-sm' 
                          : 'border-gold-champagne/20 hover:border-burgundy/40'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase font-bold text-gold-rose tracking-wider bg-gold-champagne/20 px-2 py-0.5 rounded-full">{a.title}</span>
                        {selectedAddressId === a.id && <span className="text-burgundy text-[10px] font-bold uppercase">Ship Here</span>}
                      </div>
                      <h4 className="font-semibold text-xs text-charcoal">{a.recipient_name}</h4>
                      <p className="text-[10px] text-gray-500 leading-relaxed truncate">{a.address_line}</p>
                      <div className="text-[10px] text-gray-400 flex items-center gap-1"><Phone className="h-3 w-3" /> {a.phone}</div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              /* Address Create Form */
              <form onSubmit={handleAddNewAddress} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Title (e.g. Home, Office)</label>
                    <input
                      type="text"
                      value={addressTitle}
                      onChange={(e) => setAddressTitle(e.target.value)}
                      placeholder="Home"
                      className="w-full text-xs p-3 border border-gold-champagne outline-none rounded-xl bg-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Recipient Name</label>
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Elena Gilbert"
                      className="w-full text-xs p-3 border border-gold-champagne outline-none rounded-xl bg-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Contact Number</label>
                    <input
                      type="tel"
                      value={addressPhone}
                      onChange={(e) => setAddressPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full text-xs p-3 border border-gold-champagne outline-none rounded-xl bg-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Street Address</label>
                    <input
                      type="text"
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder="Flat No, Wing, Society Name, Street"
                      className="w-full text-xs p-3 border border-gold-champagne outline-none rounded-xl bg-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-charcoal/70 uppercase">City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="New Delhi"
                      className="w-full text-xs p-3 border border-gold-champagne outline-none rounded-xl bg-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-charcoal/70 uppercase">State</label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Delhi"
                      className="w-full text-xs p-3 border border-gold-champagne outline-none rounded-xl bg-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Postal PIN Code</label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="110001"
                      className="w-full text-xs p-3 border border-gold-champagne outline-none rounded-xl bg-white"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="bg-burgundy text-white font-semibold text-xs py-3 px-6 rounded-xl shadow-sm uppercase tracking-wider"
                  >
                    Save Address
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="bg-cream-dark border border-gold-champagne text-charcoal font-semibold text-xs py-3 px-6 rounded-xl uppercase tracking-wider"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* 2. Payment Method Selector */}
          <div className="bg-white border border-gold-champagne/30 rounded-2xl p-6 shadow-luxury space-y-4">
            <h2 className="font-serif text-lg font-bold text-charcoal flex items-center gap-2 border-b border-gold-champagne/15 pb-3">
              <CreditCard className="h-5 w-5 text-burgundy" /> Payment Gateway
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div
                onClick={() => setPaymentMethod('stripe')}
                className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col justify-between aspect-[3/2] transition-all duration-200 ${
                  paymentMethod === 'stripe' 
                    ? 'border-burgundy bg-burgundy/5' 
                    : 'border-gold-champagne/20 hover:border-burgundy/40'
                }`}
              >
                <div className="flex justify-between items-start">
                  <CreditCard className="h-6 w-6 text-burgundy" />
                  {paymentMethod === 'stripe' && <span className="bg-burgundy text-white p-1 rounded-full"><CheckCircle className="h-3.5 w-3.5" /></span>}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-charcoal block">Credit/Debit Card</h4>
                  <span className="text-[9px] text-gray-400 font-light">Simulated Stripe engine</span>
                </div>
              </div>

              <div
                onClick={() => setPaymentMethod('razorpay')}
                className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col justify-between aspect-[3/2] transition-all duration-200 ${
                  paymentMethod === 'razorpay' 
                    ? 'border-burgundy bg-burgundy/5' 
                    : 'border-gold-champagne/20 hover:border-burgundy/40'
                }`}
              >
                <div className="flex justify-between items-start">
                  <Landmark className="h-6 w-6 text-burgundy" />
                  {paymentMethod === 'razorpay' && <span className="bg-burgundy text-white p-1 rounded-full"><CheckCircle className="h-3.5 w-3.5" /></span>}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-charcoal block">NetBanking / UPI</h4>
                  <span className="text-[9px] text-gray-400 font-light">Simulated Razorpay engine</span>
                </div>
              </div>

              <div
                onClick={() => setPaymentMethod('cod')}
                className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col justify-between aspect-[3/2] transition-all duration-200 ${
                  paymentMethod === 'cod' 
                    ? 'border-burgundy bg-burgundy/5' 
                    : 'border-gold-champagne/20 hover:border-burgundy/40'
                }`}
              >
                <div className="flex justify-between items-start">
                  <MapPin className="h-6 w-6 text-burgundy" />
                  {paymentMethod === 'cod' && <span className="bg-burgundy text-white p-1 rounded-full"><CheckCircle className="h-3.5 w-3.5" /></span>}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-charcoal block">Cash on Delivery</h4>
                  <span className="text-[9px] text-gray-400 font-light">Pay cash upon hamper arrival</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Summary Column (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-gold-champagne/30 rounded-2xl p-6 shadow-luxury space-y-6">
          <h2 className="font-serif text-lg font-bold text-charcoal border-b border-gold-champagne/15 pb-3">Review Order</h2>

          {/* Totals list */}
          <div className="space-y-3.5 text-xs text-charcoal font-medium">
            <div className="flex justify-between">
              <span className="text-gray-400 font-light">Subtotal</span>
              <span>₹{getSubtotal()}</span>
            </div>
            
            {appliedCoupon && (
              <div className="flex justify-between text-green-600">
                <span className="font-light">Discount ({appliedCoupon.code})</span>
                <span>-₹{getDiscount()}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-gray-400 font-light">Shipping Fee</span>
              <span className="text-green-600 font-semibold uppercase">Free</span>
            </div>
            
          <div className="border-t border-gold-champagne/15 pt-3.5 flex justify-between items-end">
              <span className="text-sm font-bold text-charcoal">Total Amount</span>
              <span className="text-2xl font-bold text-burgundy">₹{getTotal()}</span>
            </div>
          </div>

          {orderError && (
            <div className="text-[10px] text-red-500 font-semibold bg-red-50 p-3 rounded-xl border border-red-100 text-center animate-pulse mt-2">
              {orderError}
            </div>
          )}

          <button
            onClick={handlePlaceOrder}
            disabled={submittingOrder}
            className="w-full bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-4 rounded-xl flex items-center justify-center space-x-2 shadow-luxury transition-all duration-200"
          >
            <span>{submittingOrder ? 'Placing Order...' : 'Place Secure Order'}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

      </div>

      {/* SECURE MOCK PAYMENT MODAL OVERLAY */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-gold shadow-luxury space-y-6"
          >
            <div className="flex items-center space-x-3 border-b border-gold-champagne/20 pb-4">
              <ShieldCheck className="h-8 w-8 text-burgundy" />
              <div>
                <h3 className="font-serif text-lg font-bold text-charcoal">Stripe Payment Sandbox</h3>
                <span className="text-[9px] text-gray-400 block uppercase font-bold tracking-wider">Test Transactions mode</span>
              </div>
            </div>

            <form onSubmit={handleSimulatePaymentConfirm} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Mock Card Number</label>
                <input
                  type="text"
                  placeholder="4242 4242 4242 4242"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full text-xs p-3 border border-gold-champagne rounded-xl outline-none focus:border-burgundy font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-charcoal/70 uppercase">Expiry Date</label>
                  <input
                    type="text"
                    placeholder="12/28"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full text-xs p-3 border border-gold-champagne rounded-xl outline-none focus:border-burgundy font-medium"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-charcoal/70 uppercase">CVV Code</label>
                  <input
                    type="password"
                    placeholder="123"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    className="w-full text-xs p-3 border border-gold-champagne rounded-xl outline-none focus:border-burgundy font-medium"
                    required
                  />
                </div>
              </div>

              <div className="bg-cream-dark/30 p-4 rounded-xl text-[10px] text-gray-500 font-light flex items-center justify-between border border-gold-champagne/10">
                <span>Paying Celebration Box</span>
                <span className="font-bold text-burgundy text-sm">₹{getTotal()}</span>
              </div>

              {paymentValidationError && (
                <div className="text-[10px] text-red-500 font-semibold bg-red-50 p-3 rounded-xl border border-red-100 text-center animate-pulse">
                  {paymentValidationError}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-3.5 rounded-xl shadow-md transition-colors duration-200"
              >
                Authorize Payment
              </button>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
