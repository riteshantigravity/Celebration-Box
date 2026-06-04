import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronRight, Heart } from 'lucide-react';

const DEFAULT_SLIDES = [
  {
    src: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=1920&auto=format&fit=crop&q=80',
    alt: 'Elegant gift wrapping',
    label: 'Curated luxury hampers',
    emotion: 'Because the right gift says what words sometimes cannot.',
  },
  {
    src: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1920&auto=format&fit=crop&q=80',
    alt: 'Premium gift box',
    label: 'Handcrafted surprise boxes',
    emotion: 'Turn an ordinary day into a memory they will keep forever.',
  },
  {
    src: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?w=1920&auto=format&fit=crop&q=80',
    alt: 'Celebration gifts',
    label: 'Every occasion, every feeling',
    emotion: 'Birthdays, festivals, anniversaries — celebrate every milestone with heart.',
  },
  {
    src: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=1920&auto=format&fit=crop&q=80',
    alt: 'Festive gifts',
    label: 'Festivals & family moments',
    emotion: 'Share joy across distances with hampers made to feel personal.',
  },
  {
    src: 'https://images.unsplash.com/photo-1486427944299-ee195b6c2e38?w=1920&auto=format&fit=crop&q=80',
    alt: 'Warm gift presentation',
    label: 'Moments that feel personal',
    emotion: 'Small details — ribbon, note, scent — that show you truly care.',
  },
];

const SLIDE_INTERVAL_MS = 5000;

const flipVariants = {
  enter: (direction) => ({
    rotateY: direction > 0 ? 88 : -88,
    opacity: 0,
    scale: 0.94,
    x: direction > 0 ? 40 : -40,
  }),
  center: {
    rotateY: 0,
    opacity: 1,
    scale: 1,
    x: 0,
  },
  exit: (direction) => ({
    rotateY: direction > 0 ? -88 : 88,
    opacity: 0,
    scale: 0.94,
    x: direction > 0 ? -40 : 40,
  }),
};

export default function HeroCover({ guestMode = false, productHighlights = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const slides = useMemo(() => {
    const fromProducts = (productHighlights || [])
      .filter((p) => p.image_url)
      .slice(0, 3)
      .map((p) => ({
        src: p.image_url,
        alt: p.name,
        label: `What's new — ${p.name}`,
        emotion: 'Fresh in our collection. Register free to save favourites and checkout.',
        productSlug: p.slug,
      }));
    return fromProducts.length > 0 ? [...fromProducts, ...DEFAULT_SLIDES.slice(0, 3)] : DEFAULT_SLIDES;
  }, [productHighlights]);

  const goToSlide = (index) => {
    const nextDir = index > activeIndex ? 1 : -1;
    setDirection(nextDir);
    setActiveIndex(index);
  };

  const advanceSlide = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    setActiveIndex(0);
    setDirection(1);
  }, [slides.length]);

  useEffect(() => {
    const timer = setInterval(advanceSlide, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [advanceSlide]);

  const slide = slides[activeIndex];

  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-charcoal rounded-b-3xl shadow-luxury mx-2 sm:mx-4 mt-2">
      {/* Image stage — 3D flip */}
      <div className="absolute inset-0 z-0 rounded-b-3xl overflow-hidden hero-flip-stage">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={`slide-${activeIndex}-${slide.src}`}
            custom={direction}
            variants={flipVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.85, ease: [0.32, 0.72, 0, 1] }}
            className="hero-flip-card absolute inset-0"
          >
            <img
              src={slide.src}
              alt={slide.alt}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/95 via-charcoal/70 to-charcoal/40 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/30 to-burgundy/20 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(212,175,55,0.12),transparent_55%)] pointer-events-none" />
        <div className="hero-shimmer absolute inset-0 pointer-events-none opacity-40" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full py-24">
        <div className="max-w-2xl space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex items-center space-x-2 bg-gold-champagne/10 border border-gold-champagne/30 px-3 py-1.5 rounded-full w-fit text-gold-light backdrop-blur-sm"
          >
            {guestMode ? <Heart className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            <span className="text-xs font-semibold uppercase tracking-widest">
              {guestMode ? 'Gifts with feeling' : 'Premium Art Gifting'}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.1] text-white"
          >
            Pack Your Emotions in a{' '}
            <span className="text-gold font-serif italic">Celebration Box</span>
          </motion.h1>

          <AnimatePresence mode="wait">
            <motion.p
              key={`emotion-${activeIndex}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
              className="text-base sm:text-lg text-gray-200 font-light leading-relaxed max-w-xl"
            >
              {slide.emotion}
            </motion.p>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.p
              key={`label-${activeIndex}`}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.45 }}
              className="text-sm text-gold-light/90 font-light italic"
            >
              {slide.label}
            </motion.p>
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="flex flex-wrap gap-3 pt-4"
          >
            {slide.productSlug ? (
              <Link
                to={`/products/${slide.productSlug}`}
                className="group inline-flex items-center gap-2 bg-gold text-charcoal text-xs font-semibold uppercase tracking-widest px-8 py-4 rounded-full hover:bg-gold-light transition-all shadow-gold-glow"
              >
                View this hamper
                <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <Link
                to="/shop"
                className="group inline-flex items-center gap-2 bg-gold text-charcoal text-xs font-semibold uppercase tracking-widest px-8 py-4 rounded-full hover:bg-gold-light transition-all shadow-gold-glow"
              >
                Browse hampers
                <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            )}
            {guestMode && (
              <Link
                to="/register"
                className="inline-flex items-center gap-2 border border-white/40 text-white text-xs font-semibold uppercase tracking-widest px-8 py-4 rounded-full hover:bg-white/10 transition-all"
              >
                Join free — unlock gifts
              </Link>
            )}
          </motion.div>
        </div>

        {/* Dot indicators */}
        <div className="absolute bottom-10 left-4 sm:left-8 flex items-center gap-3 z-20">
          {slides.map((s, i) => (
            <button
              key={`dot-${i}`}
              type="button"
              onClick={() => goToSlide(i)}
              aria-label={`Slide ${i + 1}`}
              className={`transition-all duration-500 rounded-full ${
                i === activeIndex ? 'w-10 h-2 bg-gold' : 'w-2 h-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>

        {/* Circular gallery — thumbs on a ring, dashed ring rotates */}
        <div className="hidden lg:block absolute bottom-8 right-6 z-20 w-40 h-40">
          <div
            className="hero-orbit-track absolute inset-2 rounded-full border border-dashed border-white/25"
            aria-hidden
          />
          {slides.slice(0, 6).map((s, i) => {
            const count = Math.min(slides.length, 6);
            const angle = (i / count) * 360 - 90;
            const rad = (angle * Math.PI) / 180;
            const radius = 62;
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;
            const isActive = i === activeIndex % count;
            return (
              <button
                key={`orbit-${i}`}
                type="button"
                onClick={() => goToSlide(i)}
                className={`absolute w-14 h-14 rounded-lg overflow-hidden border-2 transition-all duration-300 -translate-x-1/2 -translate-y-1/2 ${
                  isActive ? 'border-gold scale-110 shadow-gold-glow z-10' : 'border-white/30 opacity-75 hover:opacity-100 hover:border-white/60'
                }`}
                style={{
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                }}
              >
                <img src={s.src} alt="" className="w-full h-full object-cover" />
              </button>
            );
          })}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-[9px] uppercase tracking-widest text-white/45 font-semibold">Gallery</span>
          </div>
        </div>

        {/* Mobile / tablet — horizontal circulating strip */}
        <div className="lg:hidden absolute bottom-4 left-0 right-0 z-20 overflow-hidden px-4">
          <motion.div
            className="flex gap-2"
            animate={{ x: [0, -((slides.length - 1) * 76)] }}
            transition={{
              duration: slides.length * 3,
              repeat: Infinity,
              ease: 'linear',
              repeatType: 'loop',
            }}
          >
            {[...slides, ...slides].map((s, i) => (
              <button
                key={`strip-${i}`}
                type="button"
                onClick={() => goToSlide(i % slides.length)}
                className={`shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 ${
                  i % slides.length === activeIndex ? 'border-gold' : 'border-white/25'
                }`}
              >
                <img src={s.src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
