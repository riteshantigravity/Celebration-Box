import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsApi, festivalsApi, categoriesApi } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import GiftCard from '../components/GiftCard';
import FestivalBanner from '../components/FestivalBanner';
import CountdownTimer from '../components/CountdownTimer';
import HomeAmbientBackground from '../components/HomeAmbientBackground';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  Bot,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { getEffectivePrice, isWithinBudget, formatRupee } from '../utils/budget';

const COVER_SLIDES = [
  {
    title: 'Gifts that celebrate every special moment',
    subtitle: 'Premium presentation for birthdays, festivals, and love',
    description: 'Explore beautifully wrapped gift boxes, curated hampers, and celebration-ready surprises.',
    image: 'https://images.unsplash.com/photo-1511988617509-a57c8a288659?w=1600&auto=format&fit=crop',
    action: { label: 'Shop celebration gifts', path: '/shop' },
  },
  {
    title: 'Festive hampers made for Diwali, Christmas, and more',
    subtitle: 'Limited-time offers with premium styling',
    description: 'Discover festival-themed gift sets with candles, sweets, flowers, and premium keepsakes.',
    image: 'https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?w=1600&auto=format&fit=crop',
    action: { label: 'Browse festival deals', path: '/sale/diwali-sale' },
  },
  {
    title: 'Flowers, cakes, and heartfelt surprises',
    subtitle: 'Make every occasion unforgettable',
    description: 'Choose from elegant bouquets, celebration cakes, and curated gift combinations.',
    image: 'https://images.unsplash.com/photo-1523362628745-0c100150b7e7?w=1600&auto=format&fit=crop',
    action: { label: 'Explore gifts', path: '/shop' },
  },
];

const SPECIAL_CATEGORY_BACKGROUNDS = {
  festivals: 'https://images.unsplash.com/photo-1480319001596-c50f450bff4c?w=900&auto=format&fit=crop',
  corporate: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&auto=format&fit=crop',
};

const FESTIVAL_THEMES = {
  diwali: {
    saleBg: 'https://images.unsplash.com/photo-1575941002716-3d1b3fbc7530?w=1600&auto=format&fit=crop',
    cardBg: 'https://images.unsplash.com/photo-1604369195737-4653c9aae86a?w=900&auto=format&fit=crop',
    highlight: '24% OFF',
    accentGradient: 'linear-gradient(135deg, #ffb347, #d98622, #7e261f)',
    tag: 'Diwali Special',
  },
  christmas: {
    saleBg: 'https://images.unsplash.com/photo-1518459031867-a89b944bffe7?w=1600&auto=format&fit=crop',
    cardBg: 'https://images.unsplash.com/photo-1485230890409-74ab42cfb42a?w=900&auto=format&fit=crop',
    highlight: 'Festive Picks',
    accentGradient: 'linear-gradient(135deg, #105734, #1d8b5b, #f4e6a7)',
    tag: 'Christmas Glow',
  },
  valentine: {
    saleBg: 'https://images.unsplash.com/photo-1514996937319-344454492b37?w=1600&auto=format&fit=crop',
    cardBg: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=900&auto=format&fit=crop',
    highlight: 'Heartfelt Offers',
    accentGradient: 'linear-gradient(135deg, #ff7ca3, #d94471, #7f1534)',
    tag: 'Valentine Delights',
  },
};

const DEFAULT_FESTIVAL_THEME = {
  saleBg: 'https://images.unsplash.com/photo-1511988617509-a57c8a288659?w=1600&auto=format&fit=crop',
  cardBg: 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=900&auto=format&fit=crop',
  highlight: 'Seasonal Savings',
  accent: 'from-[#6b5b95] via-[#b17dbd] to-[#f8c6d3]',
  tag: 'Festive Collection',
};

const getFestivalTheme = (festival) => {
  if (!festival) return DEFAULT_FESTIVAL_THEME;
  const lower = `${festival.name || ''} ${festival.slug || ''}`.toLowerCase();
  if (/diwali/.test(lower)) return FESTIVAL_THEMES.diwali;
  if (/christmas|xmas/.test(lower)) return FESTIVAL_THEMES.christmas;
  if (/valentine|love/.test(lower)) return FESTIVAL_THEMES.valentine;
  return DEFAULT_FESTIVAL_THEME;
};

const QUICK_CATEGORIES = [
  { name: 'Birthdays', image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=300&auto=format&fit=crop', path: '/shop?category=birthday-gifts' },
  { name: 'Anniversary', image: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=300&auto=format&fit=crop', path: '/shop?category=anniversary-gifts' },
  { name: 'Festivals', image: 'https://images.unsplash.com/photo-1512886082-6e7916cb0b03?w=300&auto=format&fit=crop', path: '/sale/diwali-sale' },
  { name: 'Corporate', image: 'https://images.unsplash.com/photo-1521791136368-1a8df3f95b35?w=300&auto=format&fit=crop', path: '/shop?category=corporate-gifts' },
  { name: 'Cakes & Treats', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&auto=format&fit=crop', path: '/shop?category=birthday-gifts' },
];

const AI_PROMPTS = [
  'Diwali hamper under ₹2500',
  'Gift set for office celebration',
  'Romantic anniversary surprise',
  'Flower & cake combo ideas',
];

const testimonials = [
  {
    name: 'Sophia Carter',
    location: 'Mumbai',
    quote: 'The Velvet Drawer Box was breathtaking! My mother was in tears when she opened her Birthday Box.',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop',
  },
  {
    name: 'Rohan Malhotra',
    location: 'Bangalore',
    quote: 'Our clients loved the personalized packaging. It looked ultra-premium and felt truly thoughtful.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop',
  },
  {
    name: 'Aanya Verma',
    location: 'New Delhi',
    quote: 'Building my own hamper was so fun — real-time pricing and beautiful presentation made it easy.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop',
  },
];

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const isGuest = !authLoading && !user;

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [budgetGifts, setBudgetGifts] = useState([]);
  const [activeFestivals, setActiveFestivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [emailSubscribed, setEmailSubscribed] = useState(false);
  const [email, setEmail] = useState('');
  const [coverIndex, setCoverIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCoverIndex((prev) => (prev + 1) % COVER_SLIDES.length);
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [prodRes, festivalRes, categoriesRes] = await Promise.all([
          productsApi.list({ sort: 'newest' }),
          festivalsApi.listActive().catch(() => ({ data: [] })),
          categoriesApi.list().catch(() => ({ data: [] })),
        ]);
        const hampers = prodRes.data || [];
        setFeaturedProducts(hampers.slice(0, 4));
        setNewArrivals(hampers.slice(0, 4));
        
        // Filter budget gifts under ₹2500
        const underBudget = hampers
          .filter((p) => p.price <= 2500)
          .sort((a, b) => a.price - b.price);
        setBudgetGifts(underBudget.slice(0, 4));
        setActiveFestivals(festivalRes.data || []);

        // Keep full category list so we can render parent cards plus subcategory chips
        setCategories(categoriesRes.data || []);
      } catch (err) {
        console.error('Error loading home page resources', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleSubscribeSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setEmailSubscribed(true);
      setEmail('');
    }
  };

  const parentCategories = categories.filter((cat) => !cat.parent_id);
  const activeFestival = activeFestivals[0] || null;
  const festivalTheme = getFestivalTheme(activeFestival);

  return (
    <div className="relative min-h-screen home-page overflow-x-hidden">
      <HomeAmbientBackground />

      <div className="relative z-10 space-y-16 sm:space-y-20 pb-20">
        
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/15 shadow-[0_40px_120px_rgba(20,15,38,0.32)] bg-[#110f1b]">
            <img
              src={COVER_SLIDES[coverIndex].image}
              alt={COVER_SLIDES[coverIndex].title}
              className="absolute inset-0 h-full w-full object-cover brightness-90 contrast-95"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0f0d18]/95 via-[#0f0d18]/45 to-[#0f0d18]/95" />
            <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
              <div className="max-w-3xl space-y-4">
                <p className="text-sm uppercase tracking-[0.28em] text-pink-200 font-semibold">Gift inspiration</p>
                <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white leading-tight">
                  {COVER_SLIDES[coverIndex].title}
                </h1>
                <p className="max-w-2xl text-sm sm:text-base text-white/80 leading-relaxed">
                  {COVER_SLIDES[coverIndex].description}
                </p>
                <div className="flex flex-wrap gap-3 items-center">
                  <Link
                    to={COVER_SLIDES[coverIndex].action.path}
                    className="inline-flex items-center gap-2 rounded-full bg-gold text-[#4A1525] px-6 py-3 font-semibold uppercase tracking-[0.18em] shadow-luxury"
                  >
                    {COVER_SLIDES[coverIndex].action.label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/smart-finder"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm text-white/90 transition hover:bg-white/15"
                  >
                    Try Gift AI
                  </Link>
                </div>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center gap-2">
              {COVER_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCoverIndex(idx)}
                  className={`h-2.5 w-2.5 rounded-full transition ${coverIndex === idx ? 'bg-white' : 'bg-white/40 hover:bg-white/70'}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCoverIndex((coverIndex - 1 + COVER_SLIDES.length) % COVER_SLIDES.length)}
              className="absolute left-4 top-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white shadow-lg transition hover:bg-white/20"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setCoverIndex((coverIndex + 1) % COVER_SLIDES.length)}
              className="absolute right-4 top-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white shadow-lg transition hover:bg-white/20"
              aria-label="Next slide"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 shadow-[0_40px_120px_rgba(22,17,45,0.28)]">
            <img
              src={festivalTheme.saleBg}
              alt={`${activeFestival?.name || 'Festive'} sale`}
              className="absolute inset-0 h-full w-full object-cover brightness-90 contrast-105"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/25 to-black/80" />
            <div className="relative z-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] items-center p-6 sm:p-10">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-white/90">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: festivalTheme.accentGradient }}
                  />
                  {festivalTheme.tag}
                </div>
                <h2 className="text-3xl sm:text-4xl xl:text-5xl font-serif font-bold text-white leading-tight">
                  {activeFestival?.name || 'Festive Flash Sale'}
                </h2>
                <p className="max-w-2xl text-sm sm:text-base text-white/80 leading-relaxed">
                  {activeFestival?.description || 'Enjoy limited-time festive savings on premium gift boxes, flowers, cakes, and celebration bundles.'}
                </p>
                <div className="flex flex-wrap gap-3 items-center">
                  <Link
                    to={`/sale/${activeFestival?.slug || 'diwali-sale'}`}
                    className="inline-flex items-center gap-2 rounded-full bg-gold text-[#4A1525] px-6 py-3 font-semibold uppercase tracking-[0.18em] shadow-luxury"
                  >
                    Shop the Sale
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <span className="rounded-full bg-white/10 px-4 py-3 text-xs uppercase tracking-[0.24em] text-white/90">
                    Hurry up! Limited stock
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-3xl bg-white/10 border border-white/15 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
                      <span className="text-xl">🔥</span>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/70">Discount</p>
                      <p className="font-semibold text-white">{festivalTheme.highlight} across best-selling boxes</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-3xl bg-white/10 border border-white/15 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
                      <span className="text-xl">⏳</span>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/70">Urgency</p>
                      <p className="font-semibold text-white">Live countdown keeps the excitement on</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="rounded-[2rem] border border-white/15 bg-black/30 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-white/15 to-white/5 text-white shadow-lg">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.28em] text-white/70">Hurry up!</p>
                    <p className="text-xl font-semibold text-white">Festive flash sale ends soon</p>
                  </div>
                </div>
                <div className="rounded-3xl bg-black/40 p-5 border border-white/10">
                  <CountdownTimer endDate={activeFestival?.end_date || new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString()} label="Countdown" />
                </div>
                <div className="mt-6 grid gap-3">
                  <div className="rounded-3xl bg-white/5 p-4 text-sm text-white/80">
                    <p className="font-semibold text-white">What's inside</p>
                    <ul className="mt-3 space-y-2 list-disc list-inside text-white/70">
                      <li>Premium packaging with lights and flowers</li>
                      <li>Festive cakes, sweets, and surprise keepsakes</li>
                      <li>Curated combos for family and corporate gifting</li>
                    </ul>
                  </div>
                  <div className="rounded-3xl bg-white/5 p-4 text-sm text-white/80">
                    <p className="font-semibold text-white">Perfect for</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs uppercase tracking-widest text-white/80">Diwali</span>
                      <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs uppercase tracking-widest text-white/80">Festivals</span>
                      <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs uppercase tracking-widest text-white/80">Corporate</span>
                      <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs uppercase tracking-widest text-white/80">Cakes</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#B76E79]">Shop by Category</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-charcoal mt-3">Popular gift categories</h2>
            <div className="mx-auto mt-4 h-1.5 w-24 rounded-full bg-gradient-to-r from-[#d98622] to-[#d44b6a]" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {parentCategories.map((item) => {
              const isFestive = /festival|festive|sale/i.test(item.name);
              const isCorporate = /corporate/i.test(item.name);
              const cardBackground = isFestive
                ? festivalTheme.cardBg
                : isCorporate
                ? SPECIAL_CATEGORY_BACKGROUNDS.corporate
                : item.image_url || SPECIAL_CATEGORY_BACKGROUNDS.festivals;

              return (
                <Link
                  key={item.id}
                  to={`/categories/${item.slug}`}
                  className="category-card-3d relative overflow-hidden rounded-[2.25rem] h-64 transition duration-500 hover:-translate-y-1 hover:shadow-[0_30px_70px_rgba(74,21,37,0.22)] group"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    style={{ backgroundImage: `url('${cardBackground}')` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute left-6 top-6 rounded-full bg-white/10 p-3 shadow-[0_10px_30px_rgba(255,255,255,0.08)]">
                    <span className="text-white/75 text-xs uppercase tracking-[0.24em]">{isFestive ? 'Festive' : isCorporate ? 'Corporate' : 'Exclusive'}</span>
                  </div>
                  <div className="relative z-10 flex h-full flex-col justify-end p-6">
                    <h3 className="font-serif text-3xl font-bold text-white leading-tight drop-shadow-[0_10px_25px_rgba(0,0,0,0.5)]">
                      {item.name}
                    </h3>
                    <p className="mt-3 max-w-[80%] text-sm text-white/75 leading-relaxed line-clamp-2">
                      {item.description || 'Choose from curated sets and premium bundles.'}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[2.25rem] border border-white/10 bg-[#0a101c]/90 shadow-luxury p-6 sm:p-8 backdrop-blur-sm">
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] items-start">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 text-xs uppercase tracking-[0.26em] text-white/80">
                  <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#ff7ca3] to-[#f9c0d0]" />
                  AI gifting concierge
                </div>
                <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white leading-tight">
                  Meet your AI shopping assistant
                </h2>
                <p className="max-w-2xl text-sm text-white/75 leading-relaxed">
                  Get personalized gift ideas for any occasion with conversational prompts, fast recommendations, and premium presentation.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {AI_PROMPTS.slice(0, 4).map((prompt) => (
                    <button
                      key={prompt}
                      className="rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-white/85 hover:bg-white/10 transition"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/smart-finder"
                    className="inline-flex items-center gap-2 rounded-full bg-pink-500 text-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] shadow-luxury transition hover:bg-pink-600"
                  >
                    Start chat
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-3 text-xs uppercase tracking-[0.2em] text-white/80">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    Typing indicator live
                  </span>
                </div>
              </div>
              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.18)]">
                <div className="rounded-[1.75rem] bg-[#0d1525] p-5">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.26em] text-white/60">Recommended for you</p>
                      <h3 className="text-xl font-semibold text-white">Gift ideas in seconds</h3>
                    </div>
                    <div className="rounded-3xl bg-white/10 px-3 py-2 text-[11px] uppercase tracking-[0.22em] text-white/80">
                      AI Picks
                    </div>
                  </div>
                  <div className="space-y-4">
                    {featuredProducts.slice(0, 3).map((product) => (
                      <div key={product.id} className="rounded-3xl border border-white/10 bg-white/5 p-4 flex items-center gap-4">
                        <img src={product.image_url || 'https://images.unsplash.com/photo-1511988617509-a57c8a288659?w=120&auto=format&fit=crop'} alt={product.name} className="h-16 w-16 rounded-3xl object-cover" />
                        <div>
                          <p className="text-sm font-semibold text-white">{product.name}</p>
                          <p className="text-xs uppercase tracking-[0.24em] text-white/50">{formatRupee(getEffectivePrice(product))}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 rounded-3xl bg-white/5 p-4 text-sm text-white/80">
                    <p className="font-semibold text-white">Need a more tailored gift?</p>
                    <p className="mt-2 leading-relaxed">Tell our assistant who the gift is for, your budget, and the occasion to get curated boxes in under 15 seconds.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[2.25rem] border border-white/15 bg-gradient-to-br from-[#fff6f2] via-[#fff1e6] to-[#f8eef7] shadow-luxury p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl space-y-3">
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#a64724] font-semibold">Budget-friendly favorites</p>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal tracking-tight">
                  Realistic prices, premium presentation
                </h2>
                <p className="text-sm text-charcoal/70 leading-relaxed">
                  Curated under ₹2500, these gift options feel luxe without the stretch. Perfect for thoughtful surprises that still delight.
                </p>
              </div>
              <Link
                to="/budget-gifts"
                className="inline-flex items-center justify-center rounded-full border border-[#a64724] bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-[#a64724] transition hover:bg-[#fff4ea]"
              >
                Explore budget picks
              </Link>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {budgetGifts.slice(0, 4).map((prod) => (
                <GiftCard key={prod.id} product={prod} className="rounded-[1.75rem] border border-white/20 shadow-[0_20px_50px_rgba(150,100,125,0.12)]" />
              ))}
            </div>
          </div>
        </section>

        {/* 3. Trending / Best Sellers */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-gold-rose">Best Sellers</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-charcoal font-serif">Popular Hampers This Week</h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-burgundy hover:text-gold-dark"
            >
              See all trending <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-[3/4] rounded-2xl bg-cream-dark/40 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {featuredProducts.map((prod) => (
                <GiftCard key={prod.id} product={prod} />
              ))}
            </div>
          )}
        </section>

        {/* 4. Guest CTA Strip / Customizer Promo */}
        {isGuest ? (
          <section className="max-w-4xl mx-auto px-4 text-center space-y-6">
            <Sparkles className="h-8 w-8 text-gold mx-auto" />
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
              Ready to send something unforgettable?
            </h2>
            <p className="text-sm text-charcoal/70 font-light leading-relaxed">
              Join Celebration Box to wishlist hampers, track orders, and build your own custom gift box.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/register"
                className="bg-burgundy text-white text-xs font-semibold uppercase tracking-widest px-8 py-4 rounded-full hover:bg-burgundy-accent shadow-luxury"
              >
                Register — it's free
              </Link>
              <Link
                to="/shop"
                className="border border-gold-champagne text-charcoal text-xs font-semibold uppercase tracking-widest px-8 py-4 rounded-full hover:border-burgundy hover:text-burgundy bg-white/50 backdrop-blur-sm"
              >
                Browse without signing up
              </Link>
            </div>
          </section>
        ) : (
          <section className="bg-[#FAF6F0] py-14 border-y border-gold-champagne/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <span className="text-xs font-bold uppercase tracking-widest text-burgundy">Custom packaging</span>
                <h2 className="text-3xl font-bold text-charcoal font-serif">Design your dream hamper</h2>
                <p className="text-sm text-gray-600 font-light leading-relaxed">
                  Pick box style, ribbon, greeting card, and fillings — see pricing update in real-time as you build.
                </p>
                <Link
                  to="/customizer"
                  className="inline-block bg-burgundy text-white text-xs font-semibold uppercase tracking-widest px-8 py-4 rounded-full shadow-luxury"
                >
                  Launch customizer
                </Link>
              </div>
              <img
                src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800&auto=format&fit=crop"
                alt="Custom hamper"
                className="rounded-2xl border border-gold shadow-luxury w-full object-cover aspect-[4/3]"
              />
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
