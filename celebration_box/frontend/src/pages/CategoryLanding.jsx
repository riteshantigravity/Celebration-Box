import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { categoriesApi, productsApi } from '../utils/api';
import GiftCard from '../components/GiftCard';
import { Sparkles, ArrowRight, Gift, Loader2, Compass, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CategoryLanding() {
  const { slug } = useParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubOptionId, setSelectedSubOptionId] = useState(null);
  const [productsLoading, setProductsLoading] = useState(false);

  // Fetch all categories on mount
  useEffect(() => {
    const loadCategories = async () => {
      setLoading(true);
      try {
        const catRes = await categoriesApi.list();
        setCategories(catRes.data || []);
      } catch (err) {
        console.error('Error fetching categories:', err);
      } finally {
        setLoading(false);
      }
    };
    loadCategories();
  }, []);

  // Compute the current main category
  const mainCategory = useMemo(() => {
    return categories.find(c => c.slug === slug && !c.parent_id);
  }, [categories, slug]);

  // Compute sub-groups (direct children of the main category) organized by mega_menu_group
  const subGroups = useMemo(() => {
    if (!mainCategory) return [];
    // Prefer explicit parent_id relationship when available.
    let children = categories.filter(c => c.parent_id === mainCategory.id);

    // Fallback: some API responses may omit parent_id; use slug-prefix matching as a resilient heuristic
    if (children.length === 0) {
      const prefix = mainCategory.slug || mainCategory.name.toLowerCase().replace(/\s+/g, '-');
      children = categories.filter(c => c.id !== mainCategory.id && c.slug && c.slug.startsWith(prefix));
    }
    
    // Group by mega_menu_group
    const groupMap = {};
    children.forEach(child => {
      const groupName = child.mega_menu_group || 'Other';
      if (!groupMap[groupName]) {
        groupMap[groupName] = {
          name: groupName,
          items: []
        };
      }
      groupMap[groupName].items.push(child);
    });
    
    return Object.values(groupMap);
  }, [categories, mainCategory]);

  // Gather all leaf subcategories under this main category
  const allLeafOptions = useMemo(() => {
    if (!mainCategory) return [];
    // Prefer parent_id, fallback to slug prefix if parent_id is not present in the API payload
    const byParent = categories.filter(c => c.parent_id === mainCategory.id);
    if (byParent.length > 0) return byParent;
    const prefix = mainCategory.slug || mainCategory.name.toLowerCase().replace(/\s+/g, '-');
    return categories.filter(c => c.id !== mainCategory.id && c.slug && c.slug.startsWith(prefix));
  }, [categories, mainCategory]);

  // Select the first leaf option by default when the slug changes or loaded
  useEffect(() => {
    if (allLeafOptions.length > 0) {
      // Find first option that has products if possible, or just the first option
      setSelectedSubOptionId(allLeafOptions[0].id);
    } else {
      setSelectedSubOptionId(null);
    }
  }, [allLeafOptions]);

  // Load products for the active leaf option
  useEffect(() => {
    if (!selectedSubOptionId) {
      setProducts([]);
      return;
    }
    const activeOpt = categories.find(c => c.id === selectedSubOptionId);
    if (!activeOpt) return;

    const loadProducts = async () => {
      setProductsLoading(true);
      try {
        const prodRes = await productsApi.list({ category: activeOpt.slug });
        setProducts(prodRes.data || []);
      } catch (err) {
        console.error('Error fetching products for option:', err);
      } finally {
        setProductsLoading(false);
      }
    };
    loadProducts();
  }, [selectedSubOptionId, categories]);

  const activeSubOption = useMemo(() => {
    return categories.find(c => c.id === selectedSubOptionId);
  }, [categories, selectedSubOptionId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-cream-light/35">
        <Loader2 className="h-10 w-10 text-burgundy animate-spin" />
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#6B5E5B]">Loading Curation Space...</p>
      </div>
    );
  }

  if (!mainCategory) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 rounded-3xl bg-white border border-gold-champagne/30 text-center space-y-4 shadow-luxury">
        <AlertCircle className="h-12 w-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-serif font-bold text-charcoal">Category Not Found</h2>
        <p className="text-xs text-gray-500">The requested category could not be resolved or was recently deleted.</p>
        <Link to="/" className="inline-block bg-burgundy text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 sm:space-y-14">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden rounded-[2rem] border border-gold-champagne/20 shadow-luxury bg-gradient-to-r from-burgundy via-[#601525] to-charcoal text-white">
        {mainCategory.image_url && (
          <img
            src={mainCategory.image_url}
            alt={mainCategory.name}
            className="absolute inset-0 h-full w-full object-cover opacity-35 hover:scale-105 transition-transform duration-700 pointer-events-none"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-burgundy/80 via-[#4A1525]/75 to-transparent pointer-events-none" />
        <div className="relative z-10 p-8 sm:p-12 lg:p-16 flex flex-col justify-center min-h-[220px] sm:min-h-[280px] max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 w-fit bg-gold text-[#4A1525] text-[9px] font-extrabold uppercase px-2.5 py-1 rounded-full shadow-sm">
            <Sparkles className="h-3 w-3" /> Custom Curation
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-extrabold tracking-tight">{mainCategory.name}</h1>
          <p className="text-xs sm:text-sm text-white/90 font-light leading-relaxed">
            {mainCategory.description || `Browse our exclusive collection of luxury treats and custom options hand-picked for ${mainCategory.name}.`}
          </p>
        </div>
      </section>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8 items-start">
        {/* Sidebar Accordion (Sub-Groups & Sub-Options) */}
        <aside className="space-y-6 bg-white/70 backdrop-blur-md p-6 rounded-3xl border border-gold-champagne/30 shadow-luxury">
          <div className="flex items-center gap-2 pb-4 border-b border-gold-champagne/20">
            <Gift className="h-5 w-5 text-burgundy" />
            <h3 className="font-serif text-base font-bold text-charcoal">Categories & Options</h3>
          </div>

          <div className="space-y-6 max-h-[600px] overflow-y-auto pr-1">
            {subGroups.map(group => {
              if (!group.items || group.items.length === 0) return null;

              return (
                <div key={group.name} className="space-y-2.5">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-[#B76E79]">
                    {group.name.replace(/-/g, ' ')}
                  </h4>
                  <div className="flex flex-col gap-1.5 pl-1">
                    {group.items.map(option => {
                      const isSelected = selectedSubOptionId === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setSelectedSubOptionId(option.id)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs transition-all duration-200 flex items-center justify-between border ${
                            isSelected
                              ? 'bg-burgundy text-white font-bold border-burgundy shadow-md translate-x-1'
                              : 'bg-cream-light/30 text-charcoal border-gold-champagne/15 hover:border-burgundy/40 hover:bg-cream-light/60 font-medium'
                          }`}
                        >
                          <span>{option.name}</span>
                          <ArrowRight className={`h-3.5 w-3.5 opacity-80 ${isSelected ? 'translate-x-0.5' : 'translate-x-0'}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {subGroups.length === 0 && (
              <div className="text-center py-8 text-xs text-gray-400 italic">
                No subcategories currently defined.
              </div>
            )}
          </div>
        </aside>

        {/* Dynamic Products Catalog Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-4 flex-wrap pb-4 border-b border-gold-champagne/10">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal">
                {activeSubOption ? activeSubOption.name : 'Gifts Collection'}
              </h2>
              <p className="text-xs text-gray-400 mt-1 font-light">
                {activeSubOption?.description || 'Browse dummy gifts and customized items curated for this category.'}
              </p>
            </div>
            <span className="text-[10px] bg-gold-champagne/20 text-[#6B5E5B] px-3 py-1 rounded-full font-bold uppercase tracking-wider">
              {products.length} Gift{products.length !== 1 ? 's' : ''} Found
            </span>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 py-12">
              {[1, 2, 3].map(i => (
                <div key={i} className="aspect-[3/4] rounded-2xl bg-cream-dark/20 animate-pulse border border-gold-champagne/15" />
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {products.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-2 sm:grid-cols-3 gap-6"
                >
                  {products.map(prod => (
                    <GiftCard key={prod.id} product={prod} />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20 bg-white/40 border border-gold-champagne/20 rounded-3xl space-y-4"
                >
                  <Compass className="h-10 w-10 text-gold mx-auto animate-bounce" />
                  <h4 className="font-serif text-base font-bold text-charcoal">No Gifts Seeded Yet</h4>
                  <p className="text-xs text-gray-400 max-w-sm mx-auto font-light leading-relaxed">
                    We haven't uploaded dummy gifts for this specific option yet. Login as Administrator to add customized gifts!
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </section>
      </div>
    </div>
  );
}
