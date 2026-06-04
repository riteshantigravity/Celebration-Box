import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productsApi } from '../utils/api';
import { useCart } from '../context/CartContext';
import ReviewSection from '../components/ReviewSection';
import { Gift, ShoppingCart, Calendar, Info, ShieldCheck, Truck, Star, Sparkles } from 'lucide-react';

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [validationError, setValidationError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await productsApi.getDetails(slug);
        setProduct(res.data);
        setActiveImage(res.data.image_url);
      } catch (err) {
        console.error("Error loading product details", err);
        setError("Product not found.");
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [slug]);

  const handleAddToCart = async () => {
    setValidationError('');
    if (!deliveryDate) {
      setValidationError("Please select a delivery date first.");
      return;
    }
    // Add standard hamper to cart with delivery date customization
    await addToCart(product.id, quantity, { deliveryDate });
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex justify-center items-center">
        <div className="h-10 w-10 border-4 border-burgundy border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-charcoal">{error}</h2>
        <Link to="/shop" className="inline-block bg-burgundy text-white px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider">
          Back to Shop
        </Link>
      </div>
    );
  }

  const discountPercent = product.discount_price 
    ? Math.round(((product.price - product.discount_price) / product.price) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Product Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
        {/* Left: Product Images */}
        <div className="space-y-4">
          <div className="relative pt-[100%] rounded-2xl overflow-hidden border border-gold-champagne/20 bg-rose-50/30">
            <img
              src={activeImage || 'https://placehold.co/800x800/800020/ffffff?text=Luxury+Hamper'}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/800x800/800020/ffffff?text=Luxury+Hamper' }}
            />
            {product.is_customizable && (
              <div className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-md text-pink-600 text-xs px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5 border border-pink-200">
                <Sparkles className="h-4 w-4" />
                <span className="font-semibold uppercase tracking-wide text-[10px]">Customizable</span>
              </div>
            )}
          </div>
          
          {/* Thumbnails Row */}
          {product.images && product.images.length > 0 && (
            <div className="flex space-x-3 overflow-x-auto py-1">
              <button
                onClick={() => setActiveImage(product.image_url)}
                className={`w-20 h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 ${
                  activeImage === product.image_url ? 'border-burgundy' : 'border-transparent'
                }`}
              >
                <img src={product.image_url} alt="Main" className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/800x800/800020/ffffff?text=Luxury+Hamper' }} />
              </button>
              {product.images.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(img.image_url)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 ${
                    activeImage === img.image_url ? 'border-burgundy' : 'border-transparent'
                  }`}
                >
                  <img src={img.image_url} alt="Thumbnail" className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/800x800/800020/ffffff?text=Luxury+Hamper' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gold-rose">{product.category.name}</span>
            <h1 className="text-3xl sm:text-4xl font-bold text-charcoal leading-tight">{product.name}</h1>
            
            {/* Rating summary */}
            <div className="flex items-center space-x-1.5 text-gold text-sm pt-1">
              <Star className="h-4 w-4 fill-current" />
              <span className="font-bold text-charcoal">4.8</span>
              <span className="text-gray-400 font-light">(24 verified customer reviews)</span>
            </div>
          </div>

          <div className="border-y border-gold-champagne/20 py-4 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center space-x-3">
                {product.discount_price ? (
                  <>
                    <span className="text-3xl font-bold text-burgundy">₹{product.discount_price}</span>
                    <span className="text-base text-gray-400 line-through">₹{product.price}</span>
                  </>
                ) : (
                  <span className="text-3xl font-bold text-burgundy">₹{product.price}</span>
                )}
              </div>
              <p className="text-[10px] text-gray-400 font-light">Inclusive of all local taxes</p>
            </div>
            
            {discountPercent > 0 && (
              <span className="bg-burgundy text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                Save {discountPercent}% Today
              </span>
            )}
          </div>

          <p className="text-sm text-gray-600 font-light leading-relaxed">
            {product.description}
          </p>

          {/* Delivery & Quantity controls */}
          {!product.is_customizable && (
            <div className="space-y-4 bg-cream-dark/25 p-6 rounded-2xl border border-gold-champagne/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Delivery Date Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-charcoal/70 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-burgundy" /> Delivery Date
                </label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    min={new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]} // Min 2 days from today
                    className={`w-full text-xs p-3 rounded-xl border outline-none bg-white font-medium transition-colors ${
                      validationError ? 'border-red-500 focus:border-red-600' : 'border-gold-champagne focus:border-burgundy'
                    }`}
                    required
                  />
                  {validationError && (
                    <p className="text-[10px] text-red-500 font-semibold mt-1 animate-pulse">{validationError}</p>
                  )}
                </div>

              {/* Quantity Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-charcoal/70">Quantity</label>
                <div className="flex items-center border border-gold-champagne rounded-xl bg-white overflow-hidden w-fit h-[46px]">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 hover:bg-gray-100 text-charcoal font-bold text-sm"
                  >
                    -
                  </button>
                  <span className="px-4 py-2 text-sm font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 py-2 hover:bg-gray-100 text-charcoal font-bold text-sm"
                  >
                    +
                  </button>
                </div>
              </div>

            </div>

            <p className="text-[10px] text-gray-500 font-light flex items-center gap-1">
              <Info className="h-3 w-3 text-gold-rose" /> Curated hampers require 2 days prep time before dispatch.
            </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            {product.is_customizable ? (
              <Link
                to={`/customizer?base=${product.slug}`}
                className="flex-grow bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-4 rounded-xl flex items-center justify-center space-x-2 shadow-luxury hover:shadow-luxury-lg transition-all duration-200"
              >
                <Gift className="h-4 w-4" />
                <span>Customize Package Contents</span>
              </Link>
            ) : (
              <button
                onClick={handleAddToCart}
                className="flex-grow bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-4 rounded-xl flex items-center justify-center space-x-2 shadow-luxury hover:shadow-luxury-lg transition-all duration-200"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Add to Shopping Cart</span>
              </button>
            )}
          </div>

          {/* Guarantees list */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gold-champagne/15 text-center text-[10px] text-gray-500 font-light">
            <div className="space-y-1">
              <Truck className="h-5 w-5 text-gold mx-auto" />
              <span className="block font-medium text-charcoal">Express Shipping</span>
              <span>Available in metro cities</span>
            </div>
            <div className="space-y-1">
              <ShieldCheck className="h-5 w-5 text-gold mx-auto" />
              <span className="block font-medium text-charcoal">Quality Assured</span>
              <span>Premium curated items only</span>
            </div>
            <div className="space-y-1">
              <Gift className="h-5 w-5 text-gold mx-auto" />
              <span className="block font-medium text-charcoal">Premium Packing</span>
              <span>Velvet boxes & Satin wrapping</span>
            </div>
          </div>

        </div>

      </div>

      {/* Reviews Module */}
      <ReviewSection productId={product.id} />

    </div>
  );
}
