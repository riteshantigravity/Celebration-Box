import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAdminView } from '../context/AdminViewContext';
import { useCart } from '../context/CartContext';
import {
  Gift,
  ShoppingCart,
  User,
  LogOut,
  Shield,
  Search,
  MapPin,
  ChevronDown,
  Briefcase,
  Clock,
  HelpCircle,
  Menu,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, role, loading, logout } = useAuth();
  const { enterConsole } = useAdminView();
  const { getCartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // Navigation states
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('New Delhi');
  const [customPincode, setCustomPincode] = useState('');
  const [birthdayMegaOpen, setBirthdayMegaOpen] = useState(false);

  const accountMenuRef = useRef(null);
  const locationRef = useRef(null);

  // Close menus on click outside
  useEffect(() => {
    const handleDocumentClick = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleDocumentClick);
    return () => document.removeEventListener('mousedown', handleDocumentClick);
  }, []);

  // Close menus on navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    setBirthdayMegaOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handlePincodeSubmit = (e) => {
    e.preventDefault();
    if (customPincode.trim()) {
      setSelectedCity(`PIN: ${customPincode}`);
      setLocationModalOpen(false);
      setCustomPincode('');
    }
  };

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const isAdminConsole = role === 'admin' && location.pathname.startsWith('/admin');

  if (isAuthPage || isAdminConsole) {
    return (
      <nav className="sticky top-0 z-50 bg-cream-light/95 backdrop-blur-md border-b border-gold-champagne/30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2 group">
              <Gift className="h-6 w-6 text-burgundy group-hover:rotate-12 transition-transform duration-300" />
              <span className="font-serif text-xl font-bold tracking-wider text-burgundy">
                Celebration <span className="text-gold">Box</span>
              </span>
            </Link>
            {isAdminConsole && (
              <span className="text-[10px] bg-burgundy/10 text-burgundy px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Admin Console
              </span>
            )}
          </div>
        </div>
      </nav>
    );
  }

  const popularCities = ['New Delhi', 'Mumbai', 'Bangalore', 'Kolkata', 'Chennai', 'Hyderabad', 'Pune'];

  return (
    <div className="sticky top-0 z-50 w-full flex flex-col">
      {/* 1. Announcement Bar */}
      <div className="bg-[#4A1525] text-white text-center py-2 px-4 text-[10px] sm:text-xs font-medium tracking-wide flex items-center justify-center gap-2 border-b border-gold-champagne/20">
        <span className="bg-[#D4AF37] text-[#4A1525] text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md">Offer</span>
        <span>FREE DELIVERY!!! Enjoy ₹0 shipping with our free delivery time slots</span>
      </div>

      {/* 2. Main E-Commerce Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-gold-champagne/20 py-3.5 px-4 sm:px-6 lg:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 shrink-0 group">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-burgundy to-gold-rose text-white flex items-center justify-center shadow-md border border-white/20 group-hover:rotate-6 transition-transform">
              <Gift className="h-5 w-5" />
            </div>
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-wider text-burgundy hidden sm:inline">
              Celebration<span className="text-gold font-light">Box</span>
            </span>
          </Link>

          {/* Delivery Location Picker */}
          <div className="relative shrink-0" ref={locationRef}>
            <button
              onClick={() => setLocationModalOpen(true)}
              className="flex items-center gap-1.5 text-left bg-cream-light/65 border border-gold-champagne/30 rounded-xl px-3 py-1.5 hover:border-gold-rose/40 hover:bg-cream transition-all group"
            >
              <MapPin className="h-4 w-4 text-gold-rose shrink-0" />
              <div className="hidden md:block text-[10px]">
                <p className="text-gray-400 font-medium">Deliver to?</p>
                <p className="text-charcoal font-bold max-w-[100px] truncate leading-tight flex items-center gap-0.5">
                  {selectedCity} <ChevronDown className="h-3 w-3 text-gold-rose group-hover:translate-y-0.5 transition-transform" />
                </p>
              </div>
              <span className="md:hidden text-xs font-bold text-charcoal flex items-center gap-0.5">
                {selectedCity.substring(0, 10)}... <ChevronDown className="h-3.5 w-3.5 text-gold-rose" />
              </span>
            </button>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md relative">
            <input
              type="text"
              placeholder="Search premium hampers, gifts, cakes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-cream-light/45 border border-gold-champagne/45 rounded-xl pl-4 pr-10 py-2.5 text-xs focus:outline-none focus:border-gold-rose text-charcoal font-sans transition-all focus:bg-white focus:shadow-sm"
            />
            <button type="submit" className="absolute right-3.5 top-3 text-gray-400 hover:text-burgundy">
              <Search className="h-4.5 w-4.5" />
            </button>
          </form>

          {/* Navigation Utilities */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {/* Same Day */}
            <Link
              to="/shop?delivery=same-day"
              className="hidden lg:flex flex-col items-center text-center group"
            >
              <Clock className="h-5 w-5 text-gray-400 group-hover:text-gold-rose transition-colors" />
              <span className="text-[9px] font-bold text-[#6B5E5B] uppercase tracking-wider mt-1">Same Day</span>
            </Link>

            {/* Corporate */}
            <Link
              to="/shop?category=corporate-gifts"
              className="hidden lg:flex flex-col items-center text-center group"
            >
              <Briefcase className="h-5 w-5 text-gray-400 group-hover:text-gold-rose transition-colors" />
              <span className="text-[9px] font-bold text-[#6B5E5B] uppercase tracking-wider mt-1">Corporate</span>
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative flex flex-col items-center text-center group p-1"
              aria-label="View Cart"
            >
              <div className="relative">
                <ShoppingCart className="h-5.5 w-5.5 text-gray-700 group-hover:text-burgundy transition-colors" />
                {getCartCount() > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-burgundy text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center shadow-md animate-pulse">
                    {getCartCount()}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-[9px] font-bold text-[#6B5E5B] uppercase tracking-wider mt-1">Cart</span>
            </Link>

            {/* User Dropdown */}
            <div className="relative" ref={accountMenuRef}>
              <button
                onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                className="flex flex-col items-center text-center group p-1 focus:outline-none"
              >
                <User className="h-5.5 w-5.5 text-gray-700 group-hover:text-burgundy transition-colors" />
                <span className="hidden sm:inline text-[9px] font-bold text-[#6B5E5B] uppercase tracking-wider mt-1 max-w-[65px] truncate">
                  {user ? user.full_name.split(' ')[0] : 'Hi Guest'}
                </span>
              </button>

              <AnimatePresence>
                {accountMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 top-12 w-48 rounded-2xl border border-gold-champagne/30 bg-white shadow-luxury py-2.5 z-50 text-xs"
                  >
                    {user ? (
                      <>
                        <div className="px-4 py-2 border-b border-gold-champagne/10 mb-1">
                          <p className="font-semibold text-charcoal truncate">{user.full_name}</p>
                          <p className="text-[10px] text-gray-400 truncate">{user.email}</p>
                        </div>
                        {role === 'admin' && (
                          <button
                            onClick={() => {
                              setAccountMenuOpen(false);
                              enterConsole();
                            }}
                            className="w-full text-left px-4 py-2 text-[#4A3E3D] hover:bg-gold-champagne/10 font-bold text-burgundy flex items-center gap-1.5"
                          >
                            <Shield className="h-3.5 w-3.5" /> Admin Console
                          </button>
                        )}
                        <Link
                          to="/dashboard"
                          onClick={() => setAccountMenuOpen(false)}
                          className="block px-4 py-2 text-[#4A3E3D] hover:bg-gold-champagne/10 font-medium"
                        >
                          My Account
                        </Link>
                        <Link
                          to="/dashboard?tab=orders"
                          onClick={() => setAccountMenuOpen(false)}
                          className="block px-4 py-2 text-[#4A3E3D] hover:bg-gold-champagne/10 font-medium"
                        >
                          My Orders
                        </Link>
                        <button
                          onClick={() => {
                            setAccountMenuOpen(false);
                            logout();
                          }}
                          className="w-full text-left px-4 py-2 text-rose-600 hover:bg-rose-50 font-bold border-t border-gold-champagne/10 mt-1.5 pt-2 flex items-center gap-1.5"
                        >
                          <LogOut className="h-3.5 w-3.5" /> Sign Out
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/login"
                          onClick={() => setAccountMenuOpen(false)}
                          className="block px-4 py-2 text-[#4A3E3D] hover:bg-gold-champagne/10 font-bold text-burgundy"
                        >
                          Login / Register
                        </Link>
                        <Link
                          to="/contact"
                          onClick={() => setAccountMenuOpen(false)}
                          className="block px-4 py-2 text-[#4A3E3D] hover:bg-gold-champagne/10 font-medium"
                        >
                          Contact Us
                        </Link>
                        <Link
                          to="/faq"
                          onClick={() => setAccountMenuOpen(false)}
                          className="block px-4 py-2 text-[#4A3E3D] hover:bg-gold-champagne/10 font-medium"
                        >
                          FAQs
                        </Link>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1 text-gray-700 hover:text-burgundy"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-white border-b border-gold-champagne/20 shadow-lg px-4 py-4 space-y-4"
          >
            {/* Mobile Search */}
            <form onSubmit={handleSearchSubmit} className="flex relative">
              <input
                type="text"
                placeholder="Search premium gifts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-cream-light/45 border border-gold-champagne/45 rounded-xl pl-4 pr-10 py-2.5 text-xs focus:outline-none text-charcoal"
              />
              <button type="submit" className="absolute right-3.5 top-3 text-gray-400">
                <Search className="h-4.5 w-4.5" />
              </button>
            </form>

            {/* Links List */}
            <div className="grid grid-cols-2 gap-2 text-xs font-bold uppercase tracking-wider text-charcoal pt-2">
              <Link
                to="/shop?category=birthday-gifts"
                className="bg-cream-light/40 border border-gold-champagne/20 rounded-xl px-4 py-3 text-center hover:bg-cream"
              >
                Birthday Gifts
              </Link>
              <Link
                to="/shop?category=corporate-gifts"
                className="bg-cream-light/40 border border-gold-champagne/20 rounded-xl px-4 py-3 text-center hover:bg-cream"
              >
                Corporate Gifts
              </Link>
              <Link
                to="/sale/diwali-sale"
                className="bg-cream-light/40 border border-gold-champagne/20 rounded-xl px-4 py-3 text-center hover:bg-cream"
              >
                Diwali Sale
              </Link>
              <Link
                to="/shop"
                className="bg-cream-light/40 border border-gold-champagne/20 rounded-xl px-4 py-3 text-center hover:bg-cream"
              >
                Browse All
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Mock Delivery Location Selector Modal */}
      <AnimatePresence>
        {locationModalOpen && (
          <div className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white max-w-md w-full rounded-3xl p-6 border border-gold-champagne/30 shadow-luxury"
            >
              <div className="flex justify-between items-center pb-4 border-b border-gold-champagne/10 mb-4">
                <h3 className="font-serif text-lg font-bold text-charcoal">Select Delivery Location</h3>
                <button onClick={() => setLocationModalOpen(false)} className="text-gray-400 hover:text-charcoal">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* City Quick Picker */}
              <div className="space-y-4">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Popular Cities</p>
                <div className="flex flex-wrap gap-2">
                  {popularCities.map((city) => (
                    <button
                      key={city}
                      onClick={() => {
                        setSelectedCity(city);
                        setLocationModalOpen(false);
                      }}
                      className={`text-xs px-3.5 py-1.5 rounded-full border transition-all ${
                        selectedCity === city
                          ? 'bg-burgundy text-white border-burgundy'
                          : 'border-gold-champagne/30 text-charcoal hover:bg-cream-light'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>

                <div className="border-t border-gold-champagne/10 pt-4 mt-2">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">Or enter pincode</p>
                  <form onSubmit={handlePincodeSubmit} className="flex gap-2">
                    <input
                      type="text"
                      pattern="[0-9]{6}"
                      maxLength="6"
                      required
                      placeholder="e.g. 110001"
                      value={customPincode}
                      onChange={(e) => setCustomPincode(e.target.value.replace(/\D/g, ''))}
                      className="flex-1 bg-cream-light/45 border border-gold-champagne/45 rounded-xl px-4 py-2 text-xs focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="bg-burgundy hover:bg-burgundy-accent text-white px-5 py-2 rounded-xl text-xs font-semibold"
                    >
                      Apply
                    </button>
                  </form>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
