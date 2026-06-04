import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { ordersApi, wishlistApi, remindersApi } from '../utils/api';
import GiftCard from '../components/GiftCard';
import { User, MapPin, Package, Phone, Calendar, Heart, ShieldCheck, Mail, ShoppingBag, Truck, Bell, Trash2 } from 'lucide-react';

export default function UserDashboard() {
  const navigate = useNavigate();
  const { user, addresses, removeAddress, token } = useAuth();
  
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');
  const [wishlist, setWishlist] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [reminderForm, setReminderForm] = useState({
    title: '', occasion: '', recipient_name: '', reminder_date: '', notes: '',
  });

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const loadOrders = async () => {
      setLoadingOrders(true);
      try {
        const res = await ordersApi.list();
        setOrders(res.data);
      } catch (err) {
        console.error("Error loading user orders", err);
      } finally {
        setLoadingOrders(false);
      }
    };
    loadOrders();
  }, [token]);

  useEffect(() => {
    if (!token || activeTab !== 'wishlist') return;
    wishlistApi.list().then((res) => setWishlist(res.data)).catch(console.error);
  }, [token, activeTab]);

  useEffect(() => {
    if (!token || activeTab !== 'reminders') return;
    remindersApi.list().then((res) => setReminders(res.data)).catch(console.error);
  }, [token, activeTab]);

  const handleAddReminder = async (e) => {
    e.preventDefault();
    try {
      await remindersApi.create({
        ...reminderForm,
        reminder_date: new Date(reminderForm.reminder_date).toISOString(),
      });
      setReminderForm({ title: '', occasion: '', recipient_name: '', reminder_date: '', notes: '' });
      const res = await remindersApi.list();
      setReminders(res.data);
    } catch (err) {
      console.error(err);
      alert('Could not save reminder.');
    }
  };

  const handleRemoveReminder = async (id) => {
    await remindersApi.delete(id);
    setReminders(reminders.filter((r) => r.id !== id));
  };

  const handleRemoveWishlist = async (productId) => {
    await wishlistApi.remove(productId);
    setWishlist(wishlist.filter((w) => w.product_id !== productId));
  };

  const handleRemoveAddress = async (id) => {
    if (confirm("Are you sure you want to delete this address?")) {
      try {
        await removeAddress(id);
      } catch (err) {
        console.error("Address removal failed", err);
      }
    }
  };

  const getShippingStatusBadge = (status) => {
    const s = status.toLowerCase();
    if (s === 'delivered') return 'bg-green-100 text-green-700 border-green-200';
    if (s === 'shipped') return 'bg-blue-100 text-blue-700 border-blue-200';
    if (s === 'cancelled') return 'bg-red-100 text-red-700 border-red-200';
    return 'bg-amber-100 text-amber-700 border-amber-200';
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex justify-center items-center">
        <div className="h-10 w-10 border-4 border-burgundy border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Profile Welcome Card */}
      <div className="bg-luxury-gradient text-white rounded-3xl p-6 sm:p-8 border border-gold shadow-luxury flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center space-x-4">
          <div className="bg-gold-champagne/20 p-4 rounded-2xl border border-gold-champagne/30">
            <User className="h-8 w-8 text-gold" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-gold-champagne">Greetings, {user.full_name}!</h1>
            <p className="text-xs text-gray-300 font-light mt-0.5">Manage your shipping details and explore your gifting track logs.</p>
          </div>
        </div>
        <div className="text-xs text-gray-300 font-light flex items-center gap-1">
          <ShieldCheck className="h-4 w-4 text-gold" /> Role: <span className="capitalize font-bold text-white">{user.role}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side menu tabs */}
        <div className="lg:col-span-3 bg-white border border-gold-champagne/30 rounded-2xl p-5 shadow-luxury space-y-2">
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors duration-200 flex items-center space-x-2.5 ${
              activeTab === 'orders' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-gold-champagne/15'
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Orders History ({orders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors duration-200 flex items-center space-x-2.5 ${
              activeTab === 'addresses' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-gold-champagne/15'
            }`}
          >
            <MapPin className="h-4 w-4" />
            <span>Shipping Directory ({addresses.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('wishlist')}
            className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors duration-200 flex items-center space-x-2.5 ${
              activeTab === 'wishlist' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-gold-champagne/15'
            }`}
          >
            <Heart className="h-4 w-4" />
            <span>Wishlist</span>
          </button>
          <button
            onClick={() => setActiveTab('reminders')}
            className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors duration-200 flex items-center space-x-2.5 ${
              activeTab === 'reminders' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-gold-champagne/15'
            }`}
          >
            <Bell className="h-4 w-4" />
            <span>Celebration Reminders</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors duration-200 flex items-center space-x-2.5 ${
              activeTab === 'profile' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-gold-champagne/15'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Profile settings</span>
          </button>
        </div>

        {/* Right side tab view (9 cols) */}
        <div className="lg:col-span-9 space-y-6">
          
          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              <h2 className="font-serif text-xl font-bold text-charcoal">Saved for Later</h2>
              {wishlist.length === 0 ? (
                <p className="text-sm text-gray-500">No items in your wishlist yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {wishlist.map((item) => (
                    <div key={item.id} className="relative">
                      <GiftCard product={item.product} />
                      <button
                        type="button"
                        onClick={() => handleRemoveWishlist(item.product_id)}
                        className="absolute top-3 left-3 bg-white/90 p-2 rounded-full text-rose-600 shadow"
                        title="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reminders' && (
            <div className="space-y-6">
              <h2 className="font-serif text-xl font-bold text-charcoal">Never Miss a Celebration</h2>
              <form onSubmit={handleAddReminder} className="bg-white p-6 rounded-2xl border border-gold-champagne/20 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input required placeholder="Title (e.g. Mom's Birthday)" value={reminderForm.title} onChange={(e) => setReminderForm({ ...reminderForm, title: e.target.value })} className="border border-gold-champagne/40 rounded-xl px-4 py-2 text-sm" />
                  <input type="date" required value={reminderForm.reminder_date} onChange={(e) => setReminderForm({ ...reminderForm, reminder_date: e.target.value })} className="border border-gold-champagne/40 rounded-xl px-4 py-2 text-sm" />
                  <input placeholder="Occasion" value={reminderForm.occasion} onChange={(e) => setReminderForm({ ...reminderForm, occasion: e.target.value })} className="border border-gold-champagne/40 rounded-xl px-4 py-2 text-sm" />
                  <input placeholder="Recipient name" value={reminderForm.recipient_name} onChange={(e) => setReminderForm({ ...reminderForm, recipient_name: e.target.value })} className="border border-gold-champagne/40 rounded-xl px-4 py-2 text-sm" />
                </div>
                <button type="submit" className="bg-burgundy text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest">Save Reminder</button>
              </form>
              <div className="space-y-3">
                {reminders.map((r) => (
                  <div key={r.id} className="flex justify-between items-center bg-white p-4 rounded-xl border border-gold-champagne/15">
                    <div>
                      <h4 className="font-semibold text-charcoal">{r.title}</h4>
                      <p className="text-xs text-gray-500">{new Date(r.reminder_date).toLocaleDateString()} {r.occasion && `· ${r.occasion}`}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link to="/smart-finder" className="text-xs text-burgundy underline">Smart Finder</Link>
                      <button type="button" onClick={() => handleRemoveReminder(r.id)} className="text-rose-500"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                ))}
                {reminders.length === 0 && <p className="text-xs text-gray-400">No reminders yet.</p>}
              </div>
            </div>
          )}

          {/* TAB 1: Orders History */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="font-serif text-xl font-bold text-charcoal">Your Order Logs</h2>
              
              {loadingOrders ? (
                <div className="flex justify-center py-10">
                  <div className="h-8 w-8 border-4 border-burgundy border-t-transparent rounded-full animate-spin" />
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-16 bg-white border border-gold-champagne/10 rounded-2xl p-6">
                  <ShoppingBag className="h-10 w-10 text-gold-rose mx-auto mb-2 opacity-50" />
                  <p className="text-xs text-gray-500 font-light">You haven't ordered any gifting packages yet.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div key={order.id} className="bg-white rounded-2xl border border-gold-champagne/15 shadow-luxury overflow-hidden">
                      
                      {/* Order header row */}
                      <div className="bg-cream-dark/25 px-5 py-4 border-b border-gold-champagne/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                        <div className="space-y-0.5">
                          <span className="text-gray-400 block">Order Ref</span>
                          <span className="font-bold text-burgundy">{order.order_number}</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-gray-400 block">Placed Date</span>
                          <span className="font-medium text-charcoal">{new Date(order.created_at).toLocaleDateString()}</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-gray-400 block">Tracking Code</span>
                          <span className="font-bold text-charcoal">{order.tracking_code || 'Awaiting Dispatch'}</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-gray-400 block">Order Status</span>
                          <span className={`border px-2.5 py-1 rounded-full text-[9px] uppercase font-bold tracking-wider ${getShippingStatusBadge(order.shipping_status)}`}>
                            {order.shipping_status}
                          </span>
                        </div>
                      </div>

                      {/* Order items lists */}
                      <div className="p-5 divide-y divide-gold-champagne/10">
                        {order.items.map((item) => {
                          const details = item.customization_details;
                          return (
                            <div key={item.id} className="py-4 flex items-start gap-4 text-xs">
                              {item.product.image_url && (
                                <img
                                  src={item.product.image_url}
                                  alt={item.product.name}
                                  className="h-14 w-14 rounded-lg object-cover border border-gold-champagne/15 flex-shrink-0"
                                />
                              )}
                              <div className="flex-grow space-y-1">
                                <h4 className="font-semibold text-charcoal">{item.product.name}</h4>
                                <p className="text-[10px] text-gray-400 font-light">Qty: {item.quantity} | ₹{item.price} each</p>
                                
                                {item.product.is_customizable && details && (
                                  <div className="text-[9px] text-gray-400 font-light pl-2.5 border-l-2 border-gold bg-cream-light/30 p-1.5 rounded-r-md">
                                    {details.packaging && <div>• Box: {details.packaging.name}</div>}
                                    {details.card && <div>• Card: {details.card.name}</div>}
                                    {details.personalNote && <div>• Message: "{details.personalNote}"</div>}
                                    {details.photoUrl && <div className="text-green-600 font-medium">• Polaroid attached</div>}
                                    {details.addons && details.addons.length > 0 && (
                                      <div>• Fillings: {details.addons.map(a => a.name).join(', ')}</div>
                                    )}
                                  </div>
                                )}
                              </div>
                              <span className="font-bold text-burgundy">₹{item.price * item.quantity}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Order totals summary footer */}
                      <div className="bg-cream-light/40 px-5 py-4 border-t border-gold-champagne/10 flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs gap-3">
                        <div className="text-[10px] text-gray-400 font-light max-w-xs leading-relaxed">
                          <span className="font-medium text-charcoal/70 block mb-0.5">Shipping to:</span>
                          <p className="whitespace-pre-line truncate">{order.shipping_address}</p>
                        </div>
                        
                        <div className="text-right space-y-1">
                          <div className="flex items-center space-x-2 text-[10px] text-gray-400 justify-end">
                            {order.discount_amount > 0 && <span>Coupon Saved: -₹{order.discount_amount}</span>}
                            <span className="capitalize">Payment: {order.payment_status}</span>
                          </div>
                          <div className="text-charcoal font-bold">
                            Total Paid:{' '}
                            <span className="text-lg text-burgundy font-extrabold ml-1">₹{order.total_amount}</span>
                          </div>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Addresses Directory */}
          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="font-serif text-xl font-bold text-charcoal">Shipping Addresses</h2>
                <button
                  onClick={() => navigate('/checkout')}
                  className="bg-burgundy text-white text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-xl"
                >
                  Create New Address
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((a) => (
                  <div key={a.id} className="bg-white rounded-2xl p-5 border border-gold-champagne/20 shadow-luxury space-y-3 relative">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] uppercase font-bold text-gold-rose tracking-wider bg-gold-champagne/20 px-2 py-0.5 rounded-full">{a.title}</span>
                      {a.is_default && <span className="text-green-600 text-[9px] font-bold uppercase">Default Shipping</span>}
                    </div>
                    <h3 className="font-semibold text-xs text-charcoal">{a.recipient_name}</h3>
                    <p className="text-[10px] text-gray-500 leading-relaxed whitespace-pre-line">{a.address_line}</p>
                    <div className="text-[10px] text-gray-400 flex items-center gap-1"><Phone className="h-3 w-3" /> {a.phone}</div>
                    
                    <button
                      onClick={() => handleRemoveAddress(a.id)}
                      className="text-xs text-burgundy font-semibold hover:underline block pt-2 border-t border-gold-champagne/10 mt-2"
                    >
                      Delete Address
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Profile Settings */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-2xl p-6 border border-gold-champagne/20 shadow-luxury space-y-6 max-w-xl">
              <h2 className="font-serif text-xl font-bold text-charcoal">Account Information</h2>
              
              <div className="space-y-4 text-xs">
                <div className="flex border-b border-gold-champagne/10 pb-3 justify-between">
                  <span className="text-gray-400 font-light">Full Name</span>
                  <span className="font-semibold text-charcoal">{user.full_name}</span>
                </div>
                
                <div className="flex border-b border-gold-champagne/10 pb-3 justify-between">
                  <span className="text-gray-400 font-light">Email Address</span>
                  <span className="font-semibold text-charcoal">{user.email}</span>
                </div>

                <div className="flex border-b border-gold-champagne/10 pb-3 justify-between">
                  <span className="text-gray-400 font-light">Phone Number</span>
                  <span className="font-semibold text-charcoal">{user.phone || 'Not added'}</span>
                </div>

                <div className="flex border-b border-gold-champagne/10 pb-3 justify-between">
                  <span className="text-gray-400 font-light">User Credentials Role</span>
                  <span className="capitalize font-bold text-burgundy">{user.role}</span>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
