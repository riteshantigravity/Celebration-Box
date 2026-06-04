import React, { createContext, useState, useEffect, useContext } from 'react';
import { cartApi } from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { token } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Load cart items when token is available
  const loadCart = async () => {
    if (token) {
      setLoading(true);
      try {
        const res = await cartApi.get();
        setCartItems(res.data);
      } catch (err) {
        console.error("Error fetching cart items", err);
      } finally {
        setLoading(false);
      }
    } else {
      setCartItems([]);
    }
  };

  useEffect(() => {
    loadCart();
  }, [token]);

  // Helper to calculate total price of a single cart item
  const calculateItemPrice = (item) => {
    const basePrice = item.product.discount_price || item.product.price;
    let customCost = 0.0;
    
    if (item.product.is_customizable && item.customization_details) {
      const details = item.customization_details;
      const isBaseIncludedFree = details.baseIncludedFree !== false;
      
      if (!isBaseIncludedFree) {
        customCost += basePrice;
      }

      // Packaging style price
      if (details.packaging && details.packaging.price) {
        customCost += parseFloat(details.packaging.price);
      }
      
      // Card price
      if (details.card && details.card.price) {
        customCost += parseFloat(details.card.price);
      }

      // Ribbon price
      if (details.ribbon && details.ribbon.price) {
        customCost += parseFloat(details.ribbon.price);
      }
      
      // Add-on products inside box price
      if (details.addons && Array.isArray(details.addons)) {
        details.addons.forEach(addon => {
          if (addon.price) {
            customCost += parseFloat(addon.price);
          }
        });
      }
    }
    
    return item.product.is_customizable && item.customization_details
      ? customCost
      : basePrice + customCost;
  };

  const getSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const price = calculateItemPrice(item);
      return total + (price * item.quantity);
    }, 0);
  };

  const getDiscount = () => {
    if (!appliedCoupon) return 0;
    const subtotal = getSubtotal();
    if (subtotal < appliedCoupon.min_order_value) return 0;
    
    const calculatedDiscount = subtotal * (appliedCoupon.discount_percentage / 100);
    return appliedCoupon.max_discount 
      ? Math.min(calculatedDiscount, appliedCoupon.max_discount) 
      : calculatedDiscount;
  };

  const getTotal = () => {
    const total = getSubtotal() - getDiscount();
    return Math.max(total, 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const addToCart = async (productId, quantity = 1, customizationDetails = null) => {
    if (!token) {
      alert("Please login to add items to your cart.");
      return;
    }
    try {
      await cartApi.add({
        product_id: productId,
        quantity,
        customization_details: customizationDetails
      });
      await loadCart();
    } catch (err) {
      console.error("Error adding to cart", err);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }
    try {
      await cartApi.update(itemId, { quantity });
      await loadCart();
    } catch (err) {
      console.error("Error updating cart quantity", err);
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      await cartApi.delete(itemId);
      await loadCart();
    } catch (err) {
      console.error("Error deleting cart item", err);
    }
  };

  const clearCart = async () => {
    try {
      await cartApi.clear();
      setCartItems([]);
      setAppliedCoupon(null);
    } catch (err) {
      console.error("Error clearing cart", err);
    }
  };

  const applyCoupon = (couponCode, couponsList) => {
    const coupon = couponsList.find(c => c.code.toUpperCase() === couponCode.toUpperCase() && c.active);
    if (!coupon) {
      throw new Error("Invalid or inactive coupon code.");
    }
    const subtotal = getSubtotal();
    if (subtotal < coupon.min_order_value) {
      throw new Error(`Minimum order amount of ₹${coupon.min_order_value} required for this coupon.`);
    }
    setAppliedCoupon(coupon);
    return coupon;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const value = {
    cartItems,
    loading,
    appliedCoupon,
    calculateItemPrice,
    getSubtotal,
    getDiscount,
    getTotal,
    getCartCount,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
    reloadCart: loadCart
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
