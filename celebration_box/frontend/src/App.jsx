import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layout components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AIHelperButton from './components/AIHelperButton';

// Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Customizer from './pages/Customizer';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import About from './pages/About';
import Contact from './pages/Contact';
import FAQ from './pages/FAQ';
import FestivalSale from './pages/FestivalSale';
import GiftQuiz from './pages/GiftQuiz';
import SmartFinder from './pages/SmartFinder';
import BudgetGifts from './pages/BudgetGifts';
import OccasionGroup from './pages/OccasionGroup';
import CategoryLanding from './pages/CategoryLanding';

// Role-Based Router Guards
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, role, user, loading } = useAuth();
  const effectiveRole = user?.role || role;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream/30">
        <div className="h-8 w-8 border-4 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && effectiveRole && !allowedRoles.includes(effectiveRole)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppChrome({ children }) {
  const { role } = useAuth();
  const location = useLocation();
  const isAdminConsole = role === 'admin' && location.pathname.startsWith('/admin');
  const isHome = location.pathname === '/';

  if (isAdminConsole) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main className={`flex-grow ${isHome ? 'home-page-layout bg-transparent' : ''}`}>{children}</main>
      <Footer />
      <AIHelperButton />
    </>
  );
}

export default function App() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div
      className={`min-h-screen flex flex-col text-charcoal font-sans selection:bg-gold-rose selection:text-white ${
        isHome ? 'bg-transparent' : 'bg-cream-light'
      }`}
    >
      <AppChrome>
        <Routes>
          {/* Public Consumer Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/products/:slug" element={<ProductDetails />} />
          <Route path="/customizer" element={<Customizer />} />
          <Route path="/find-a-gift" element={<GiftQuiz />} />
          <Route path="/gift-finder" element={<Navigate to="/find-a-gift" replace />} />
          <Route path="/smart-finder" element={<SmartFinder />} />
          <Route path="/budget-gifts" element={<BudgetGifts />} />
          <Route path="/occasions/:slug" element={<OccasionGroup />} />
          <Route path="/categories/:slug" element={<CategoryLanding />} />
          <Route path="/sale/:slug" element={<FestivalSale />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<FAQ />} />

          {/* Authentication */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Secure Customer Routing */}
          <Route
            path="/cart"
            element={
              <ProtectedRoute allowedRoles={['customer', 'admin']}>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute allowedRoles={['customer', 'admin']}>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['customer', 'admin']}>
                <UserDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin console — no customer navbar/footer */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback to Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppChrome>
    </div>
  );
}
