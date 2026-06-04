import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { productsApi, categoriesApi } from '../utils/api';
import GiftCard from '../components/GiftCard';
import { Search, SlidersHorizontal, ArrowUpDown, Tag } from 'lucide-react';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [priceRange, setPriceRange] = useState('');
  const [productType, setProductType] = useState('');
  const [sortOption, setSortOption] = useState('');

  useEffect(() => {
    if (searchParams.get('price_max') === '999') {
      navigate('/budget-gifts', { replace: true });
    }
  }, [searchParams, navigate]);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || '');
    setSearchQuery(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const catRes = await categoriesApi.list();
        setCategories(catRes.data);
      } catch (err) {
        console.error('Error loading categories', err);
      }
    };
    loadCategories();
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        let priceMin = undefined;
        let priceMax = undefined;
        if (priceRange === 'under-1000') {
          priceMax = 999;
        } else if (priceRange === '1000-2500') {
          priceMin = 1000;
          priceMax = 2500;
        } else if (priceRange === '2500-5000') {
          priceMin = 2500;
          priceMax = 5000;
        } else if (priceRange === 'over-5000') {
          priceMin = 5000;
        }

        const params = {
          category: selectedCategory || undefined,
          q: searchQuery || undefined,
          price_min: priceMin,
          price_max: priceMax,
          type: productType || undefined,
          sort: sortOption || undefined,
        };

        const res = await productsApi.list(params);
        setProducts(res.data);
      } catch (err) {
        console.error('Error fetching shop products', err);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [selectedCategory, searchQuery, priceRange, productType, sortOption]);

  const clearFilters = () => {
    setSelectedCategory('');
    setSearchQuery('');
    setPriceRange('');
    setProductType('');
    setSortOption('');
    setSearchParams({});
  };

  const glassPanel =
    'rounded-3xl bg-gradient-to-br from-pink-100/70 via-rose-50/80 to-violet-100/70 shadow-2xl border border-white/40 backdrop-blur-lg';

  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-rose-50 via-pink-50 to-purple-100">
      {/* Floating blur orbs */}
      <div
        className="absolute top-10 left-10 w-72 h-72 bg-pink-300 opacity-20 blur-3xl rounded-full pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute bottom-10 right-10 w-72 h-72 bg-purple-300 opacity-20 blur-3xl rounded-full pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute top-1/3 right-1/4 w-80 h-80 bg-fuchsia-200 opacity-15 blur-3xl rounded-full pointer-events-none"
        aria-hidden
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Page header */}
        <div className={`${glassPanel} p-8 sm:p-10`}>
          <span className="text-xs font-bold uppercase tracking-widest text-pink-600/80">Celebration Box</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-charcoal font-serif mt-2">Browse Gifts</h1>
          <p className="text-sm text-charcoal/70 font-light mt-2 max-w-2xl">
            Curated luxury hampers and thoughtful surprises — filter by occasion, budget, or style.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          {/* Filters sidebar */}
          <aside className={`${glassPanel} p-6 space-y-6 lg:sticky lg:top-24 lg:self-start`}>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-charcoal flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-pink-500" /> Filters
              </h2>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs text-pink-600 hover:text-burgundy font-medium underline"
              >
                Clear all
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase text-charcoal/70">Search hampers</label>
              <div className="relative bg-white/60 border border-white/60 rounded-xl flex items-center px-3 py-2 backdrop-blur-sm">
                <input
                  type="text"
                  placeholder="chocolates, candles, box..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs outline-none bg-transparent"
                />
                <Search className="h-4 w-4 text-gray-400 shrink-0" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase text-charcoal/70">Occasions</label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSearchParams(e.target.value ? { category: e.target.value } : {});
                }}
                className="w-full text-xs p-3 rounded-xl border border-white/60 focus:border-pink-300 outline-none bg-white/60 backdrop-blur-sm font-medium"
              >
                <option value="">All occasions</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase text-charcoal/70">Product type</label>
              <div className="space-y-1.5 text-xs text-gray-600 font-light">
                {[
                  { value: '', label: 'All products' },
                  { value: 'hamper', label: 'Predefined hampers' },
                  { value: 'addon', label: 'Standalone add-ons' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center space-x-2 cursor-pointer hover:text-burgundy"
                  >
                    <input
                      type="radio"
                      name="productType"
                      value={opt.value}
                      checked={productType === opt.value}
                      onChange={() => setProductType(opt.value)}
                      className="text-burgundy focus:ring-burgundy"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase text-charcoal/70">Budget</label>
              <div className="space-y-1.5 text-xs text-gray-600 font-light">
                {[
                  { value: '', label: 'Any price' },
                  { value: 'under-1000', label: 'Under ₹999' },
                  { value: '1000-2500', label: '₹1,000 – ₹2,500' },
                  { value: '2500-5000', label: '₹2,500 – ₹5,000' },
                  { value: 'over-5000', label: 'Over ₹5,000' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center space-x-2 cursor-pointer hover:text-burgundy"
                  >
                    <input
                      type="radio"
                      name="priceRange"
                      value={opt.value}
                      checked={priceRange === opt.value}
                      onChange={() => setPriceRange(opt.value)}
                      className="text-burgundy focus:ring-burgundy"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Products grid */}
          <div className="lg:col-span-3 space-y-6">
            <div
              className={`${glassPanel} flex flex-col sm:flex-row items-center justify-between p-4 gap-4`}
            >
              <span className="text-xs text-charcoal/60 font-light">
                Showing <span className="font-semibold text-charcoal">{products.length}</span> luxury items
              </span>
              <div className="flex items-center space-x-2">
                <ArrowUpDown className="h-4 w-4 text-pink-500" />
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="text-xs p-2 rounded-lg border border-white/60 focus:border-pink-300 outline-none bg-white/60 backdrop-blur-sm font-medium cursor-pointer"
                >
                  <option value="">Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="newest">New arrivals</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="rounded-2xl aspect-[3/4] border border-white/40 bg-white/40 animate-pulse backdrop-blur-sm"
                  />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className={`${glassPanel} text-center py-20 px-8 space-y-4`}>
                <Tag className="h-10 w-10 text-pink-400 mx-auto opacity-60" />
                <h3 className="font-serif text-xl font-semibold text-charcoal">No products found</h3>
                <p className="text-xs text-charcoal/60 font-light max-w-sm mx-auto">
                  Try clearing filters or browse our full collection.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="bg-burgundy text-white text-xs font-semibold uppercase tracking-wider px-6 py-3 rounded-full shadow-sm hover:bg-burgundy-accent"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((prod) => (
                  <GiftCard key={prod.id} product={prod} variant="premium" />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
