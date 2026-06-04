import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { productsApi } from '../utils/api';
import GiftCard from '../components/GiftCard';
import {
  BUDGET_TIERS,
  BUDGET_OCCASIONS,
  getEffectivePrice,
  isWithinBudget,
  formatRupee,
} from '../utils/budget';
import { Wallet, Sparkles, Gift, Heart, PartyPopper, Search } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BudgetGifts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tier, setTier] = useState('999');
  const [occasion, setOccasion] = useState('all');
  const [search, setSearch] = useState('');

  const activeTier = BUDGET_TIERS.find((t) => t.id === tier) || BUDGET_TIERS[1];

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await productsApi.list({
          price_max: activeTier.max,
          sort: 'price_asc',
        });
        setProducts(res.data);
      } catch (err) {
        console.error(err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [activeTier.max]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => isWithinBudget(p, activeTier.max));

    if (occasion !== 'all') {
      const key = occasion.toLowerCase();
      list = list.filter((p) => {
        const text = `${p.name} ${p.description || ''} ${p.tags || ''}`.toLowerCase();
        if (key === 'festive') {
          return /diwali|holi|festival|festive|rakhi|eid|navratri|christmas|pongal|onam/.test(text);
        }
        return text.includes(key.replace('-', ' ')) || text.includes(key);
      });
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    return list;
  }, [products, activeTier.max, occasion, search]);

  const priceRangeLabel =
    filtered.length > 0
      ? `${formatRupee(getEffectivePrice(filtered[0]))} – ${formatRupee(getEffectivePrice(filtered[filtered.length - 1]))}`
      : '—';

  return (
    <div className="pb-20">
      {/* Hero — middle-class focused */}
      <section className="relative bg-gradient-to-br from-burgundy via-burgundy-accent to-charcoal text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-64 h-64 bg-gold rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gold-rose rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 relative z-10">
          <div className="max-w-2xl space-y-5">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest">
              <Wallet className="h-4 w-4 text-gold" />
              Made for smart celebrations
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">
              Beautiful gifts that <span className="text-gold italic">respect your budget</span>
            </h1>
            <p className="text-sm sm:text-base text-white/85 font-light leading-relaxed">
              Thoughtful hampers, add-ons, and customizable boxes for birthdays, festivals, weddings, and everyday
              milestones — priced honestly so you never overspend.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/smart-finder"
                className="inline-flex items-center gap-2 bg-gold text-charcoal px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest"
              >
                <Sparkles className="h-4 w-4" /> Help me choose
              </Link>
              <Link
                to={`/customizer?budget=${activeTier.max}`}
                className="inline-flex items-center gap-2 border border-white/40 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-white/10"
              >
                <Gift className="h-4 w-4" /> Build from ₹999
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 space-y-8">
        {/* Budget tier cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {BUDGET_TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTier(t.id)}
              className={`text-left p-5 rounded-2xl border-2 transition-all shadow-luxury ${
                tier === t.id
                  ? 'border-gold bg-white ring-2 ring-gold/30'
                  : 'border-gold-champagne/30 bg-white/95 hover:border-burgundy/40'
              }`}
            >
              <p className="text-[10px] uppercase tracking-widest text-gold-rose font-bold">{t.hint}</p>
              <p className="font-serif text-xl font-bold text-charcoal mt-1">{t.label}</p>
              {tier === t.id && (
                <p className="text-xs text-burgundy font-semibold mt-2">Selected</p>
              )}
            </button>
          ))}
        </div>

        {/* Occasion chips — no heavy sidebar */}
        <div className="bg-cream/80 rounded-2xl border border-gold-champagne/25 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-lg font-semibold text-charcoal flex items-center gap-2">
                <PartyPopper className="h-5 w-5 text-burgundy" />
                Shop by occasion
              </h2>
              <p className="text-xs text-gray-500 mt-1">Festivals, birthdays, weddings & more — same honest prices.</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search gifts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gold-champagne/40 text-sm bg-white outline-none focus:border-burgundy"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {BUDGET_OCCASIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setOccasion(o.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  occasion === o.id
                    ? 'bg-burgundy text-white shadow-md'
                    : 'bg-white border border-gold-champagne/40 text-charcoal hover:border-burgundy'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-gray-600">
            <span className="font-semibold text-charcoal">{filtered.length}</span> gifts in{' '}
            <span className="text-burgundy font-semibold">{activeTier.label}</span>
            {occasion !== 'all' && (
              <span> · {BUDGET_OCCASIONS.find((o) => o.id === occasion)?.label}</span>
            )}
          </p>
          {filtered.length > 0 && (
            <p className="text-xs text-gray-400">Price range: {priceRangeLabel}</p>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-2xl aspect-[3/4] animate-pulse border border-gold-champagne/20" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 bg-white rounded-3xl border border-gold-champagne/20 space-y-4"
          >
            <Heart className="h-12 w-12 text-gold-rose mx-auto opacity-40" />
            <h3 className="font-serif text-xl text-charcoal">No gifts in this range yet</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Try a higher budget tier or browse all occasions. You can also build a custom box starting at ₹999.
            </p>
            <button
              type="button"
              onClick={() => setTier('1499')}
              className="text-xs text-burgundy font-bold uppercase tracking-widest underline"
            >
              Show under ₹1,499
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((p) => (
              <div key={p.id} className="relative">
                <span className="absolute top-3 left-3 z-20 bg-emerald-600 text-white text-[9px] font-bold uppercase px-2 py-1 rounded-full shadow">
                  {formatRupee(getEffectivePrice(p))}
                </span>
                <GiftCard product={p} />
              </div>
            ))}
          </div>
        )}

        {/* Trust strip for middle-class shoppers */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8">
          {[
            { title: 'Real prices', desc: 'We filter by what you pay — including sale discounts.' },
            { title: 'Every occasion', desc: 'Birthdays, Diwali, Rakhi, weddings & corporate — one place.' },
            { title: 'Start small', desc: 'Add-ons from ₹399 or build a box from ₹999.' },
          ].map((item) => (
            <div key={item.title} className="bg-white p-5 rounded-2xl border border-gold-champagne/20 text-center">
              <h4 className="font-serif font-semibold text-charcoal">{item.title}</h4>
              <p className="text-xs text-gray-500 mt-2 font-light">{item.desc}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
