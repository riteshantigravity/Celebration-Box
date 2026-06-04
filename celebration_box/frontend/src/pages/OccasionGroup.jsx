import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { productsApi } from '../utils/api';
import { ArrowRight, Sparkles } from 'lucide-react';

const OCCASION_GROUPS = {
  'personal-relationships': {
    title: 'Personal & Relationships',
    subtitle: 'Gifts for birthdays, anniversaries, bonds, apologies, love, and everyday emotions.',
    intro:
      'Thoughtful boxes for the people who matter most: partners, friends, siblings, and the “just because” moments in between.',
    featured: [
      { name: 'Personalized photo frame', hint: 'Keeps a memory close and adds a sentimental touch.' },
      { name: 'Luxury chocolates', hint: 'A classic sweet gesture for love, thanks, and celebration.' },
      { name: 'Scented candle', hint: 'Creates a warm, romantic unboxing experience.' },
      { name: 'Couple mug set', hint: 'Fun, practical, and easy to personalize for pairs.' },
      { name: 'Greeting card + note', hint: 'Pairs nicely with apology, thank-you, or surprise gifts.' },
      { name: 'Mini flower bouquet', hint: 'Simple, beautiful, and universally appreciated.' },
    ],
    hero:
      'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=1600&auto=format&fit=crop',
    accent: 'from-rose-500/90 via-burgundy/80 to-charcoal/80',
    items: [
      'Birthday',
      'Anniversary',
      'First Meeting Anniversary',
      'Friendship Day',
      'Sibling Appreciation',
      'Brother–Sister Bond',
      'Long-Distance Surprise',
      'Just Because',
      'Thank You Gifts',
      'Sorry / Apology Gifts',
      'Congratulations Gifts',
      'Miss You Gifts',
      'Thinking of You Gifts',
      'Romantic Surprise',
      'Proposal / Engagement',
      'Wedding Gifts',
      'Couple Gifts',
    ],
  },
  'family-life-moments': {
    title: 'Family & Life Moments',
    subtitle: 'Thoughtful gifts for family milestones, new beginnings, and home celebrations.',
    intro:
      'Warm gifting for family milestones, new beginnings, home celebrations, and everyday togetherness.',
    featured: [
      { name: 'Baby blanket', hint: 'A practical and thoughtful staple for new arrivals.' },
      { name: 'Plush soft toy', hint: 'Adds an adorable “aww” factor to baby and family gifting.' },
      { name: 'Memory box', hint: 'Great for preserving firsts, cards, and keepsakes.' },
      { name: 'Fresh flowers', hint: 'A gentle, celebratory touch for housewarmings and showers.' },
      { name: 'Tea-time hamper', hint: 'Comforting and easy to share with the family.' },
      { name: 'Decor candle', hint: 'Ideal for home moments and welcoming spaces.' },
    ],
    hero:
      'https://images.unsplash.com/photo-1515443961218-a51367888e4b?w=1600&auto=format&fit=crop',
    accent: 'from-amber-500/90 via-gold/75 to-charcoal/80',
    items: [
      'New Baby Arrival',
      'Baby Shower',
      'Parents Appreciation',
      'Family Reunion',
      'Housewarming',
      'Retirement Celebration',
      'Graduation Celebration',
    ],
  },
  'achievement-success': {
    title: 'Achievement & Success',
    subtitle: 'Celebrate promotions, launches, results, and every meaningful win.',
    intro:
      'Celebrate work wins, academic milestones, and brave new chapters with gifts that feel earned.',
    featured: [
      { name: 'Congratulations card', hint: 'A simple, meaningful way to mark a big win.' },
      { name: 'Desk plant', hint: 'A cheerful gift for a new job or office milestone.' },
      { name: 'Treat box', hint: 'Chocolate, cookies, or gourmet snacks for instant celebration.' },
      { name: 'Desk organizer', hint: 'Useful for promotion, startup, or office gifting.' },
      { name: 'Photo keepsake frame', hint: 'Perfect for graduation and farewell memories.' },
      { name: 'Gift voucher', hint: 'Flexible when you want the recipient to choose.' },
    ],
    hero:
      'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?w=1600&auto=format&fit=crop',
    accent: 'from-emerald-500/90 via-teal-500/75 to-charcoal/80',
    items: [
      'Promotion',
      'New Job',
      'Startup Launch',
      'Business Achievement',
      'Academic Success',
      'Exam Results',
      'Farewell Gifts',
      'Team Appreciation',
    ],
  },
  'care-luxury': {
    title: 'Care & Luxury',
    subtitle: 'A premium space for comfort, wellness, corporate, and sweet surprise gifting.',
    intro:
      'A calm, premium space for comfort, care, appreciation, and sweet surprise gifting.',
    featured: [
      { name: 'Self-care hamper', hint: 'A balanced mix of comfort and pampering essentials.' },
      { name: 'Herbal tea set', hint: 'Inspired by classic care-package gifting.' },
      { name: 'Soft blanket', hint: 'A cozy, comforting item for get-well and recovery moments.' },
      { name: 'Luxury chocolates', hint: 'Makes premium gifting feel indulgent and complete.' },
      { name: 'Wellness candle', hint: 'Brings calm to stress-relief and self-care boxes.' },
      { name: 'VIP welcome kit', hint: 'A polished choice for corporate and client gifting.' },
    ],
    hero:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1600&auto=format&fit=crop',
    accent: 'from-violet-500/90 via-fuchsia-500/75 to-charcoal/80',
    items: [
      'Get Well Soon',
      'Recovery Support',
      'Motivation & Encouragement',
      'Stress Relief Gifts',
      'Self-Care Packages',
      'Comfort & Care Hampers',
      'Corporate Gifting',
      'Client Appreciation',
      'VIP Welcome Kits',
      'Premium Hamper Gifts',
      'Luxury Chocolate Hampers',
      'Personalized Memory Boxes',
      'Love & Affection',
      'Forever Together',
      'Sweet Memories',
      'Soulmate Surprise',
      'Midnight Surprise Box',
      'Date Night Gift Box',
    ],
  },
};

export default function OccasionGroup() {
  const { slug } = useParams();
  const group = OCCASION_GROUPS[slug];
  const [products, setProducts] = useState([]);
  const [selectedChip, setSelectedChip] = useState(group?.items[0] || '');
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    setSelectedChip(group?.items[0] || '');
  }, [slug, group]);

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      if (!group) return;

      setLoadingProducts(true);
      try {
        const res = await productsApi.list({ q: group.title });
        if (!cancelled) {
          setProducts(res.data || []);
        }
      } catch (err) {
        console.error('Error loading occasion products', err);
        if (!cancelled) setProducts([]);
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [group]);

  const filteredProducts = useMemo(() => {
    if (!selectedChip) return products;
    const query = selectedChip.toLowerCase();
    return products.filter((product) => {
      const text = `${product.name} ${product.description || ''} ${product.tags || ''}`.toLowerCase();
      return text.includes(query) || text.includes(query.replace(/\s+/g, ' '));
    });
  }, [products, selectedChip]);

  if (!group) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-gold-champagne/20 shadow-luxury">
        <img
          src={group.hero}
          alt={group.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className={`absolute inset-0 bg-gradient-to-r ${group.accent}`} />
        <div className="absolute inset-0 bg-black/15" />

        <div className="relative z-10 min-h-[320px] sm:min-h-[380px] flex items-end">
          <div className="w-full p-6 sm:p-10 lg:p-12 text-white">
            <div className="max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em]">
                <Sparkles className="h-4 w-4" />
                Occasion panel
              </span>
              <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">{group.title}</h1>
              <p className="text-sm sm:text-base text-white/85 font-light leading-relaxed">{group.subtitle}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h2 className="font-serif text-2xl font-bold text-charcoal">Moments inside this panel</h2>
            <p className="text-sm text-charcoal/60 font-light">
              Filter the group by the kind of moment you want to celebrate.
            </p>
          </div>
          <Link
            to={`/shop?q=${encodeURIComponent(group.title)}`}
            className="inline-flex items-center gap-2 rounded-full border border-burgundy px-4 py-2 text-xs font-semibold uppercase tracking-widest text-burgundy hover:bg-burgundy hover:text-white transition-colors"
          >
            View all in shop
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-3xl border border-gold-champagne/20 bg-white/80 p-5 sm:p-6 shadow-luxury space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h3 className="font-serif text-xl font-semibold text-charcoal">Suggested product ideas</h3>
              <p className="text-sm text-charcoal/60 font-light">
                Inspired by popular gifting guidance and tailored for this occasion group.
              </p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-rose">
              Curated from the web
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {group.featured.map((idea) => (
              <Link
                key={idea.name}
                to={`/shop?q=${encodeURIComponent(idea.name)}`}
                className="group rounded-2xl border border-gold-champagne/20 bg-cream-light/80 p-4 hover:border-burgundy hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-rose">
                      Gift idea
                    </p>
                    <h4 className="mt-2 font-serif text-lg font-semibold text-charcoal leading-tight">
                      {idea.name}
                    </h4>
                  </div>
                  <ArrowRight className="h-4 w-4 text-burgundy group-hover:translate-x-1 transition-transform" />
                </div>
                <p className="mt-3 text-xs text-charcoal/65 font-light leading-relaxed">
                  {idea.hint}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {group.items.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSelectedChip(item)}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-widest transition-all ${
                selectedChip === item
                  ? 'bg-burgundy text-white shadow-luxury'
                  : 'bg-white border border-gold-champagne/40 text-charcoal hover:border-burgundy hover:text-burgundy'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="rounded-3xl border border-gold-champagne/20 bg-white/70 p-5 sm:p-6 shadow-luxury">
          <h3 className="font-serif text-xl font-semibold text-charcoal">{group.title}</h3>
          <p className="mt-2 text-sm text-charcoal/65 font-light leading-relaxed">{group.intro}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {group.items.slice(0, 6).map((item) => (
              <span
                key={item}
                className="rounded-full bg-cream-light border border-gold-champagne/30 px-3 py-1 text-[11px] font-semibold text-charcoal"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {loadingProducts ? (
          [1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-gold-champagne/20 bg-white/70 animate-pulse min-h-[170px]"
            />
          ))
        ) : filteredProducts.length > 0 ? (
          filteredProducts.slice(0, 6).map((product) => (
            <Link
              key={product.id}
              to={`/products/${product.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-gold-champagne/20 bg-white shadow-luxury hover:shadow-luxury-lg transition-all"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white via-cream-light to-pink-50" />
              <div className="relative p-5 sm:p-6 min-h-[220px] flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-rose">
                    Featured
                  </span>
                  <span className="rounded-full border border-gold-champagne/30 bg-white/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-charcoal">
                    Shop
                  </span>
                </div>
                <div className="space-y-3">
                  <h3 className="font-serif text-xl font-semibold text-charcoal leading-tight line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="text-xs text-charcoal/60 font-light leading-relaxed line-clamp-3">
                    {product.description || `Beautiful gifting for ${selectedChip}.`}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy group-hover:translate-x-1 transition-transform">
                    View product <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))
        ) : (
          group.items.map((item, index) => (
            <Link
              key={item}
              to={`/shop?q=${encodeURIComponent(item)}`}
              className="group relative overflow-hidden rounded-2xl border border-gold-champagne/20 bg-white shadow-luxury hover:shadow-luxury-lg transition-all"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white via-cream-light to-pink-50" />
              <div className="relative p-5 sm:p-6 min-h-[170px] flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-rose">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="rounded-full border border-gold-champagne/30 bg-white/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-charcoal">
                    Explore
                  </span>
                </div>
                <div className="space-y-3">
                  <h3 className="font-serif text-xl font-semibold text-charcoal leading-tight">{item}</h3>
                  <p className="text-xs text-charcoal/60 font-light leading-relaxed">
                    Thoughtful gifting built around this moment.
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy group-hover:translate-x-1 transition-transform">
                    Shop this moment <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))
        )}
      </section>
    </div>
  );
}
