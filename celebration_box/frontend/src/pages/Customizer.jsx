import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { productsApi, adminApi } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Box, Gift, FileText, Image as ImageIcon, Sparkles, Check, ChevronRight, ChevronLeft, ShoppingBag, Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Customizer() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token, role } = useAuth();
  const { addToCart } = useCart();
  
  const baseSlug = searchParams.get('base');
  const budgetParam = searchParams.get('budget');
  
  // Customizer loading states
  const [baseProduct, setBaseProduct] = useState(null);
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState('box'); // box, message, additions, summary
  
  // Customization selection state
  const [selectedBox, setSelectedBox] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [selectedRibbon, setSelectedRibbon] = useState(null);
  const [personalNote, setPersonalNote] = useState('');
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [budgetLimit, setBudgetLimit] = useState(budgetParam ? Number(budgetParam) : 999);
  const [adminAddModal, setAdminAddModal] = useState({ isOpen: false, category: null });
  const [adminForm, setAdminForm] = useState({ name: '', price: '', image_url: '' });
  const [adminSaving, setAdminSaving] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [budgetWarning, setBudgetWarning] = useState('');
  const [budgetOverrideAccepted, setBudgetOverrideAccepted] = useState(false);

  useEffect(() => {
    const initCustomizer = async () => {
      setLoading(true);
      try {
        // 1. Fetch Customizer Options
        const optsRes = await productsApi.getCustomizerOptions();
        setOptions(optsRes.data);
        
        // 2. Fetch base product if provided
        let baseProd = null;
        if (baseSlug) {
          try {
            const prodRes = await productsApi.getDetails(baseSlug);
            baseProd = prodRes.data;
          } catch(e) {
            console.error("Base product not found, falling back to blank canvas", e);
          }
        }
        
        // Fallback to blank canvas box if not provided or error
        if (!baseProd) {
          try {
            const fallbackRes = await productsApi.getDetails('design-your-own-surprise-box');
            baseProd = fallbackRes.data;
          } catch(e) {
            // Hard fallback if seed failed
            baseProd = { id: 7, name: "Design-Your-Own Box", price: 999.0, is_customizable: true };
          }
        }
        
        setBaseProduct(baseProd);
        
        // Pre-select default options from options list
        const packagingOpts = optsRes.data.filter(o => o.category === 'packaging');
        if (packagingOpts.length > 0) setSelectedBox(packagingOpts[0]);
        
        const cardOpts = optsRes.data.filter(o => o.category === 'card');
        if (cardOpts.length > 0) setSelectedCard(cardOpts[0]);

        const ribbonOpts = optsRes.data.filter(o => o.category === 'ribbon');
        if (ribbonOpts.length > 0) setSelectedRibbon(ribbonOpts[0]);
        
      } catch (err) {
        console.error("Error launching customizer", err);
      } finally {
        setLoading(false);
      }
    };
    initCustomizer();
  }, [baseSlug]);

  // Upload handler for polaroid image print
  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Check authentication since upload is admin/secure endpoint
    if (!token) {
      alert("Please login first to upload photos for printing.");
      return;
    }
    
    setUploadingPhoto(true);
    try {
      const res = await adminApi.uploadImage(file);
      setUploadedPhotoUrl(res.data.url);
    } catch (err) {
      console.error("Photo upload error", err);
      alert("Failed to upload photo. Ensure you are signed in.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Add-on fillings selection toggles
  const toggleAddon = (addon) => {
    const exists = selectedAddons.some(a => a.id === addon.id);
    if (exists) {
      setSelectedAddons(selectedAddons.filter(a => a.id !== addon.id));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  // Running total calculation
  const calculateTotal = () => {
    if (!baseProduct) return 0;
    const boxPrice = selectedBox ? selectedBox.price : 0;
    const cardPrice = selectedCard ? selectedCard.price : 0;
    const ribbonPrice = selectedRibbon ? selectedRibbon.price : 0;
    const addonsPrice = selectedAddons.reduce((sum, a) => sum + a.price, 0);
    return boxPrice + cardPrice + ribbonPrice + addonsPrice;
  };

  const total = useMemo(
    () => calculateTotal(),
    [selectedBox, selectedCard, selectedRibbon, selectedAddons]
  );
  const exceedsBudget = budgetLimit > 0 && total > budgetLimit;

  useEffect(() => {
    if (!budgetLimit || total <= budgetLimit) {
      setBudgetWarning('');
      setBudgetOverrideAccepted(false);
      return;
    }

    setBudgetWarning(`Your selected items total ₹${total}, which exceeds your budget of ₹${budgetLimit}.`);
  }, [budgetLimit, total]);

  const handleAddToCart = async () => {
    setValidationError('');
    if (!deliveryDate) {
      setValidationError("Please select a delivery date first.");
      return;
    }

    if (exceedsBudget && !budgetOverrideAccepted) {
      const shouldContinue = window.confirm(
        `Your selected items total ₹${total}, which is above your budget of ₹${budgetLimit}. Do you want to continue anyway?`
      );
      if (!shouldContinue) return;
      setBudgetOverrideAccepted(true);
    }
    
    const customizationDetails = {
      baseIncludedFree: true,
      packaging: selectedBox,
      card: selectedCard,
      ribbon: selectedRibbon,
      personalNote,
      photoUrl: uploadedPhotoUrl,
      addons: selectedAddons,
      deliveryDate,
      budgetLimit,
      totalSelectedItems: total
    };

    await addToCart(baseProduct.id, 1, customizationDetails);
    navigate('/cart');
  };

  const handleAdminQuickAdd = async (e) => {
    e.preventDefault();
    setAdminSaving(true);
    try {
      const payload = {
        name: adminForm.name,
        category: adminAddModal.category,
        price: parseFloat(adminForm.price),
        image_url: adminForm.image_url,
        active: true
      };
      await adminApi.createCustomizerOption(payload);
      const optsRes = await productsApi.getCustomizerOptions();
      setOptions(optsRes.data);
      setAdminAddModal({ isOpen: false, category: null });
      setAdminForm({ name: '', price: '', image_url: '' });
    } catch (err) {
      console.error(err);
      alert("Failed to add option");
    } finally {
      setAdminSaving(false);
    }
  };

  if (loading || !baseProduct) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex justify-center items-center">
        <div className="h-10 w-10 border-4 border-burgundy border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Filter categories
  const boxes = options.filter(o => o.category === 'packaging');
  const cards = options.filter(o => o.category === 'card');
  const ribbons = options.filter(o => o.category === 'ribbon');
  const fillings = options.filter(o => o.category === 'addon_item');

  const steps = [
    { id: 'box', label: '1. Box Style', icon: Box },
    { id: 'message', label: '2. Message & Card', icon: FileText },
    { id: 'additions', label: '3. Fillings', icon: Sparkles },
    { id: 'summary', label: '4. Summary', icon: Gift }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Title & Stepper Header */}
      <div className="flex flex-col md:flex-row items-center justify-between border-b border-gold-champagne/20 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-charcoal">Gifting Canvas</h1>
          <p className="text-xs text-gray-500 font-light mt-1">Customizing base: <span className="font-semibold text-burgundy">{baseProduct.name}</span></p>
        </div>
        
        {/* Stepper bubbles */}
        <div className="flex items-center space-x-2 bg-cream-dark/30 p-1.5 rounded-full border border-gold-champagne/25">
          {steps.map((st) => {
            const Icon = st.icon;
            const isActive = activeStep === st.id;
            return (
              <button
                key={st.id}
                onClick={() => setActiveStep(st.id)}
                className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                  isActive ? 'bg-burgundy text-white shadow-sm' : 'text-charcoal hover:bg-gold-champagne/30'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{st.label.split('. ')[1]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT PANEL: 3D/Interactive Live Canvas Preview (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-gold-champagne/30 rounded-2xl p-6 shadow-luxury sticky top-24 space-y-6">
          <h3 className="font-serif text-lg font-bold text-charcoal border-b border-gold-champagne/15 pb-3">Box Preview Canvas</h3>
          
          {/* Virtual Render Container */}
          <div className="bg-cream-light rounded-xl p-6 aspect-square flex flex-col justify-center items-center border border-gold-champagne/20 relative shadow-inner overflow-hidden group">
            
            {/* Box wrapping rendering */}
            <motion.div
              layout
              className="relative w-48 h-48 bg-burgundy rounded-xl shadow-luxury flex flex-col justify-center items-center text-center p-4 border border-gold"
            >
              <Box className="h-12 w-12 text-gold-champagne/80 mb-2" />
              <span className="text-[10px] text-gold-champagne/80 uppercase font-semibold tracking-wider">Celebration Box</span>
              <h4 className="font-serif text-sm font-semibold text-white mt-1 leading-tight">{selectedBox ? selectedBox.name.split(' (')[0] : 'Base Box'}</h4>
              
              {/* Ribbon wrap overlay graphic */}
              {selectedRibbon && (
                <div className="absolute inset-x-0 h-6 bg-gold/70 top-1/2 -translate-y-1/2 flex items-center justify-center border-y border-gold-light pointer-events-none">
                  <span className="text-[8px] text-charcoal font-bold tracking-widest">{selectedRibbon.name.split(' Ribbon')[0]}</span>
                </div>
              )}
            </motion.div>

            {/* Simulated greeting card + polaroid picture floating tags */}
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
              {/* Card visual stack */}
              {selectedCard && (
                <motion.div
                  initial={{ rotate: -5, y: 10 }}
                  animate={{ rotate: -5, y: 0 }}
                  className="bg-white p-3 rounded-lg border border-gold-champagne shadow-md w-28 text-center text-[8px] leading-tight"
                >
                  <Gift className="h-3 w-3 text-burgundy mx-auto mb-1" />
                  <span className="font-bold text-charcoal block truncate">{selectedCard.name.split(' Greeting')[0]}</span>
                  {personalNote && <p className="text-[6px] text-gray-400 mt-1 line-clamp-2">"{personalNote}"</p>}
                </motion.div>
              )}

              {/* Polaroid Photo Visual render */}
              {uploadedPhotoUrl && (
                <motion.div
                  initial={{ rotate: 8, y: 10 }}
                  animate={{ rotate: 8, y: 0 }}
                  className="bg-white p-2 pb-5 border border-gray-300 shadow-md w-24 text-center rounded-sm"
                >
                  <div className="aspect-square bg-gray-100 overflow-hidden mb-1">
                    <img src={uploadedPhotoUrl} alt="Polaroid print" className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/400x400/cccccc/000000?text=Photo' }} />
                  </div>
                  <span className="text-[6px] font-bold text-gray-500 font-serif tracking-widest">MEMORIES</span>
                </motion.div>
              )}
            </div>
            
            {/* Ambient Sparkles */}
            <div className="absolute top-4 right-4">
              <Sparkles className="h-5 w-5 text-gold animate-pulse" />
            </div>

          </div>

          {/* Pricing Box inside Preview */}
          <div className="bg-cream-dark/25 p-4 rounded-xl border border-gold-champagne/10 flex items-center justify-between">
            <span className="text-xs text-charcoal/70">Custom Hamper Price</span>
            <div className="text-right">
              <span className="text-2xl font-bold text-burgundy">₹{total}</span>
              <p className="text-[9px] text-gray-400">Base box included free</p>
            </div>
          </div>
          <div className={`p-4 rounded-xl border ${exceedsBudget ? 'border-amber-300 bg-amber-50' : 'border-gold-champagne/10 bg-cream-dark/25'}`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-charcoal">Budget tracker</p>
                <p className="text-[10px] text-gray-500 mt-0.5">Set a limit and we’ll warn you before checkout.</p>
              </div>
              <div className="w-32">
                <label className="block text-[9px] uppercase tracking-widest text-gray-400 mb-1">Budget</label>
                <input
                  type="number"
                  min="0"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(Number(e.target.value || 0))}
                  className="w-full rounded-lg border border-gold-champagne/30 px-3 py-2 text-xs outline-none focus:border-burgundy"
                />
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-gray-500">Selected total</span>
              <span className={`font-bold ${exceedsBudget ? 'text-amber-700' : 'text-emerald-700'}`}>₹{total}</span>
            </div>
            {budgetWarning && (
              <p className="mt-2 text-[10px] font-semibold text-amber-700">{budgetWarning}</p>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Steppers Configurations controls (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-gold-champagne/30 rounded-2xl p-6 sm:p-8 shadow-luxury min-h-[50vh] flex flex-col">
          
          <AnimatePresence mode="wait">
            
            {/* STEP 1: Box Style */}
            {activeStep === 'box' && (
              <motion.div
                key="box"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 flex-grow"
              >
                <div className="space-y-1">
                  <h2 className="font-serif text-xl font-bold text-charcoal">Select Packaging Style</h2>
                  <p className="text-xs text-gray-400 font-light">Each package features luxury aesthetics to elevate the gifting experience.</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => setSelectedBox(null)}
                    className={`cursor-pointer border-2 rounded-xl p-4 flex items-center justify-between transition-all duration-200 ${
                      !selectedBox 
                        ? 'border-burgundy bg-burgundy/5' 
                        : 'border-gold-champagne/20 hover:border-burgundy/40'
                    }`}
                  >
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold text-charcoal">Skip / No Custom Box</h4>
                      <span className="text-xs font-bold text-gray-400">₹0</span>
                    </div>
                    {!selectedBox && (
                      <div className="bg-burgundy text-white p-1 rounded-full"><Check className="h-3 w-3" /></div>
                    )}
                  </div>
                  {boxes.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBox(b)}
                      className={`cursor-pointer border-2 rounded-xl p-4 flex items-center justify-between transition-all duration-200 ${
                        selectedBox?.id === b.id 
                          ? 'border-burgundy bg-burgundy/5' 
                          : 'border-gold-champagne/20 hover:border-burgundy/40'
                      }`}
                    >
                      <div className="space-y-1">
                        <h4 className="text-xs font-semibold text-charcoal">{b.name}</h4>
                        <span className="text-xs font-bold text-burgundy">+₹{b.price}</span>
                      </div>
                      {selectedBox?.id === b.id && (
                        <div className="bg-burgundy text-white p-1 rounded-full"><Check className="h-3 w-3" /></div>
                      )}
                    </div>
                  ))}
                  {role === 'admin' && (
                    <div
                      onClick={() => setAdminAddModal({ isOpen: true, category: 'packaging' })}
                      className="cursor-pointer border-2 border-dashed border-gold-rose bg-gold-champagne/10 rounded-xl p-4 flex flex-col items-center justify-center text-burgundy hover:bg-gold-champagne/30 transition-all duration-200"
                    >
                      <Plus className="h-5 w-5 mb-1" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Add New Style</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1 pt-4 border-t border-gold-champagne/15">
                  <h2 className="font-serif text-lg font-bold text-charcoal">Select Wrap Ribbon Accent</h2>
                  <p className="text-xs text-gray-400 font-light">Add a final satin bow wrapper to seal the box.</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => setSelectedRibbon(null)}
                    className={`cursor-pointer border-2 rounded-xl p-4 flex items-center justify-between transition-all duration-200 ${
                      !selectedRibbon 
                        ? 'border-burgundy bg-burgundy/5' 
                        : 'border-gold-champagne/20 hover:border-burgundy/40'
                    }`}
                  >
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold text-charcoal">Skip / No Ribbon</h4>
                      <span className="text-xs font-bold text-gray-400">₹0</span>
                    </div>
                    {!selectedRibbon && (
                      <div className="bg-burgundy text-white p-1 rounded-full"><Check className="h-3 w-3" /></div>
                    )}
                  </div>
                  {ribbons.map((r) => (
                    <div
                      key={r.id}
                      onClick={() => setSelectedRibbon(r)}
                      className={`cursor-pointer border-2 rounded-xl p-4 flex items-center justify-between transition-all duration-200 ${
                        selectedRibbon?.id === r.id 
                          ? 'border-burgundy bg-burgundy/5' 
                          : 'border-gold-champagne/20 hover:border-burgundy/40'
                      }`}
                    >
                      <div className="space-y-1">
                        <h4 className="text-xs font-semibold text-charcoal">{r.name}</h4>
                        <span className="text-xs font-bold text-burgundy">+₹{r.price}</span>
                      </div>
                      {selectedRibbon?.id === r.id && (
                        <div className="bg-burgundy text-white p-1 rounded-full"><Check className="h-3 w-3" /></div>
                      )}
                    </div>
                  ))}
                  {role === 'admin' && (
                    <div
                      onClick={() => setAdminAddModal({ isOpen: true, category: 'ribbon' })}
                      className="cursor-pointer border-2 border-dashed border-gold-rose bg-gold-champagne/10 rounded-xl p-4 flex flex-col items-center justify-center text-burgundy hover:bg-gold-champagne/30 transition-all duration-200"
                    >
                      <Plus className="h-5 w-5 mb-1" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Add New Ribbon</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* STEP 2: Cards & Messages */}
            {activeStep === 'message' && (
              <motion.div
                key="message"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 flex-grow"
              >
                <div className="space-y-1">
                  <h2 className="font-serif text-xl font-bold text-charcoal">Select Greeting Card</h2>
                  <p className="text-xs text-gray-400 font-light">Custom card printed with your personalized message.</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => setSelectedCard(null)}
                    className={`cursor-pointer border-2 rounded-xl p-4 flex items-center justify-between transition-all duration-200 ${
                      !selectedCard 
                        ? 'border-burgundy bg-burgundy/5' 
                        : 'border-gold-champagne/20 hover:border-burgundy/40'
                    }`}
                  >
                    <div className="space-y-1 font-medium">
                      <h4 className="text-xs font-semibold text-charcoal">Skip / No Card</h4>
                      <span className="text-xs font-bold text-gray-400">₹0</span>
                    </div>
                    {!selectedCard && (
                      <div className="bg-burgundy text-white p-1 rounded-full"><Check className="h-3 w-3" /></div>
                    )}
                  </div>
                  {cards.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => setSelectedCard(c)}
                      className={`cursor-pointer border-2 rounded-xl p-4 flex items-center justify-between transition-all duration-200 ${
                        selectedCard?.id === c.id 
                          ? 'border-burgundy bg-burgundy/5' 
                          : 'border-gold-champagne/20 hover:border-burgundy/40'
                      }`}
                    >
                      <div className="space-y-1 font-medium">
                        <h4 className="text-xs font-semibold text-charcoal">{c.name}</h4>
                        <span className="text-xs font-bold text-burgundy">+₹{c.price}</span>
                      </div>
                      {selectedCard?.id === c.id && (
                        <div className="bg-burgundy text-white p-1 rounded-full"><Check className="h-3 w-3" /></div>
                      )}
                    </div>
                  ))}
                  {role === 'admin' && (
                    <div
                      onClick={() => setAdminAddModal({ isOpen: true, category: 'card' })}
                      className="cursor-pointer border-2 border-dashed border-gold-rose bg-gold-champagne/10 rounded-xl p-4 flex flex-col items-center justify-center text-burgundy hover:bg-gold-champagne/30 transition-all duration-200"
                    >
                      <Plus className="h-5 w-5 mb-1" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Add New Card</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 pt-4 border-t border-gold-champagne/15">
                  <label className="text-xs font-semibold text-charcoal/70">Personalized Message</label>
                  <textarea
                    value={personalNote}
                    onChange={(e) => setPersonalNote(e.target.value)}
                    placeholder="Type your warm wishes card note here..."
                    className="w-full text-xs p-3 rounded-xl border border-gold-champagne outline-none focus:border-burgundy min-h-[100px]"
                  />
                </div>

                {/* Polaroid photo print upload */}
                <div className="space-y-2 pt-4 border-t border-gold-champagne/15">
                  <label className="text-xs font-semibold text-charcoal/70 flex items-center gap-1">
                    <ImageIcon className="h-4 w-4 text-burgundy" /> Add Polaroid Picture Print (+Free)
                  </label>
                  
                  <div className="flex items-center space-x-4">
                    <label className="bg-cream-dark hover:bg-gold-champagne/40 border border-gold-champagne text-charcoal text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer transition-colors duration-200">
                      <span>{uploadingPhoto ? 'Uploading...' : 'Choose Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                        disabled={uploadingPhoto}
                      />
                    </label>
                    
                    {uploadedPhotoUrl ? (
                      <span className="text-xs text-green-600 font-medium">✓ Photo attached successfully!</span>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-light">PNG/JPG up to 5MB. Will print on photo card.</span>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 3: Addon Fillings */}
            {activeStep === 'additions' && (
              <motion.div
                key="additions"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 flex-grow"
              >
                <div className="space-y-1">
                  <h2 className="font-serif text-xl font-bold text-charcoal">Select Additional Fillings</h2>
                  <p className="text-xs text-gray-400 font-light">Add chocolates, candles, fairy lights, or teddy bears to customize the contents.</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[350px] overflow-y-auto pr-2">
                  {fillings.map((addon) => {
                    const isSelected = selectedAddons.some(a => a.id === addon.id);
                    return (
                      <div
                        key={addon.id}
                        onClick={() => toggleAddon(addon)}
                        className={`cursor-pointer border-2 rounded-xl p-4 flex items-center gap-3 transition-all duration-200 ${
                          isSelected 
                            ? 'border-burgundy bg-burgundy/5' 
                            : 'border-gold-champagne/20 hover:border-burgundy/40'
                        }`}
                      >
                        {addon.image_url && (
                          <img
                            src={addon.image_url}
                            alt={addon.name}
                            className="h-10 w-10 rounded-lg object-cover border border-gold-champagne/30"
                            onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/100x100/800020/ffffff?text=Item' }}
                          />
                        )}
                        <div className="flex-grow space-y-0.5">
                          <h4 className="text-xs font-semibold text-charcoal">{addon.name}</h4>
                          <span className="text-[10px] font-bold text-burgundy">+₹{addon.price}</span>
                        </div>
                        {isSelected && (
                          <div className="bg-burgundy text-white p-1 rounded-full"><Check className="h-3 w-3" /></div>
                        )}
                      </div>
                    );
                  })}
                  {role === 'admin' && (
                    <div
                      onClick={() => setAdminAddModal({ isOpen: true, category: 'addon_item' })}
                      className="cursor-pointer border-2 border-dashed border-gold-rose bg-gold-champagne/10 rounded-xl p-4 flex flex-col items-center justify-center text-burgundy hover:bg-gold-champagne/30 transition-all duration-200"
                    >
                      <Plus className="h-5 w-5 mb-1" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Add New Filling</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* STEP 4: Summary */}
            {activeStep === 'summary' && (
              <motion.div
                key="summary"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 flex-grow"
              >
                <div className="space-y-1">
                  <h2 className="font-serif text-xl font-bold text-charcoal">Verify Custom Box Summary</h2>
                  <p className="text-xs text-gray-400 font-light">Please verify selections and set a delivery date to complete.</p>
                </div>
                
                {/* Text summary cards */}
                <div className="bg-cream-light/60 border border-gold-champagne/25 p-5 rounded-2xl space-y-3.5 text-xs text-charcoal font-medium">
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-light">Base Box</span>
                    <span>{baseProduct.name} (Free)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-light">Packaging style</span>
                    <span>{selectedBox ? selectedBox.name : 'Not selected'} (+₹{selectedBox?.price || 0})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-light">Wrap Ribbon</span>
                    <span>{selectedRibbon ? selectedRibbon.name : 'Not selected'} (+₹{selectedRibbon?.price || 0})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-light">Greeting Card</span>
                    <span>{selectedCard ? selectedCard.name : 'Not selected'} (+₹{selectedCard?.price || 0})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-light">Greeting note</span>
                    <span className="truncate max-w-[200px]">{personalNote ? `"${personalNote}"` : 'None added'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-light">Polaroid attachment</span>
                    <span>{uploadedPhotoUrl ? 'Photo print attached' : 'None'}</span>
                  </div>
                  
                  {selectedAddons.length > 0 && (
                    <div className="border-t border-gold-champagne/15 pt-3 space-y-1.5">
                      <span className="text-gray-400 font-light block mb-1">Add-on Fillings ({selectedAddons.length})</span>
                      {selectedAddons.map((addon) => (
                        <div key={addon.id} className="flex justify-between font-light pl-3 text-gray-500">
                          <span>• {addon.name}</span>
                          <span className="font-medium text-charcoal">+₹{addon.price}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Delivery Date Selection lock */}
                <div className="space-y-1.5 p-4 bg-cream-dark/20 rounded-xl border border-gold-champagne/10">
                  <label className="text-xs font-semibold text-charcoal/70 flex items-center gap-1.5">
                    Delivery Date Selection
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
              </motion.div>
            )}

          </AnimatePresence>

          {/* Nav buttons in step footer */}
          <div className="mt-8 pt-6 border-t border-gold-champagne/15 flex items-center justify-between gap-4">
            {activeStep === 'box' ? (
              <div />
            ) : (
              <button
                onClick={() => {
                  const idx = steps.findIndex(s => s.id === activeStep);
                  setActiveStep(steps[idx - 1].id);
                }}
                className="flex items-center space-x-1.5 text-xs font-semibold text-charcoal/70 hover:text-burgundy"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            )}

            {activeStep === 'summary' ? (
              <button
                onClick={handleAddToCart}
                className="bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest px-8 py-3.5 rounded-xl flex items-center space-x-2 shadow-luxury"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add Custom Box to Cart</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  const idx = steps.findIndex(s => s.id === activeStep);
                  setActiveStep(steps[idx + 1].id);
                }}
                className="bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest px-8 py-3.5 rounded-xl flex items-center space-x-1 shadow-sm"
              >
                <span>Continue</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>

        </div>

      </div>

      <AnimatePresence>
        {adminAddModal.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-luxury border border-gold-champagne relative"
            >
              <button
                onClick={() => setAdminAddModal({ isOpen: false, category: null })}
                className="absolute top-4 right-4 text-gray-400 hover:text-burgundy transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
              
              <h3 className="font-serif text-2xl font-bold text-charcoal mb-2">
                Quick Add: {adminAddModal.category === 'packaging' ? 'Box Style' : adminAddModal.category === 'ribbon' ? 'Wrap Ribbon' : adminAddModal.category === 'card' ? 'Greeting Card' : 'Box Filling'}
              </h3>
              <p className="text-xs text-gray-500 mb-6 font-light">Create a new item instantly. It will appear live right away for customers.</p>
              
              <form onSubmit={handleAdminQuickAdd} className="space-y-4">
                <input
                  type="text"
                  placeholder="Item Name"
                  required
                  value={adminForm.name}
                  onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                />
                <input
                  type="number"
                  placeholder="Price in ₹"
                  required
                  value={adminForm.price}
                  onChange={(e) => setAdminForm({ ...adminForm, price: e.target.value })}
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                />
                <input
                  type="url"
                  placeholder="Image URL (Optional)"
                  value={adminForm.image_url}
                  onChange={(e) => setAdminForm({ ...adminForm, image_url: e.target.value })}
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                />
                <button
                  type="submit"
                  disabled={adminSaving}
                  className="w-full bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-3.5 rounded-xl shadow-luxury transition-all duration-200 mt-2 disabled:opacity-50"
                >
                  {adminSaving ? 'Deploying...' : 'Deploy Instantly'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
