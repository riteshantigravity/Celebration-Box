import React from 'react';
import { motion } from 'framer-motion';
import { Heart, ShieldCheck, Sparkles, Award } from 'lucide-react';

export default function About() {
  const values = [
    {
      icon: <Sparkles className="h-6 w-6 text-gold" />,
      title: "Exquisite Craftsmanship",
      desc: "Every Celebration Box is hand-wrapped with premium velvet, custom cards, and selected contents, ensuring unmatched presentation."
    },
    {
      icon: <Heart className="h-6 w-6 text-gold" />,
      title: "Personalized Warmth",
      desc: "We focus on the emotional value of gifting. Custom letters, custom box design, and Polaroid memories make each gift one-of-a-kind."
    },
    {
      icon: <ShieldCheck className="h-6 w-6 text-gold" />,
      title: "Premium Quality",
      desc: "We source gourmet chocolates, organic soy candles, and hand-picked keepsake products from top-tier brands."
    },
    {
      icon: <Award className="h-6 w-6 text-gold" />,
      title: "Seamless Experience",
      desc: "Fast delivery, real-time pricing customization, and helpful customer support help you gift without stress."
    }
  ];

  return (
    <div className="space-y-20 pb-20 pt-6">
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center bg-luxury-gradient text-white overflow-hidden py-16 rounded-3xl mx-4 sm:mx-6 lg:mx-8">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1600&auto=format&fit=crop"
            alt="About Celebration Box"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-transparent" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 w-full text-center space-y-6">
          <motion.span
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-xs font-bold uppercase tracking-widest text-gold-rose"
          >
            Our Story
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl font-bold font-serif leading-tight text-white"
          >
            Curating Moments, Packing Love
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base text-gray-300 font-light max-w-2xl mx-auto leading-relaxed"
          >
            Celebration Box started with a simple belief: gifts should feel like warm hugs, not mass-produced packages. We specialize in luxury gift boxes designed to connect hearts.
          </motion.p>
        </div>
      </section>

      {/* Main Philosophy */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-rose">The Philosophy</span>
          <h2 className="text-3xl font-bold text-charcoal font-serif">Behind Every Box</h2>
          <p className="text-sm text-gray-600 font-light leading-relaxed">
            In today's digital age, tangible gestures carry more weight than ever. That's why we focus on textures, scents, and personalization. 
            When you send a Celebration Box, you are not just sending items; you are sending a carefully designed experience.
          </p>
          <p className="text-sm text-gray-600 font-light leading-relaxed">
            From the soft velvet paper boxes to the hand-tied satin bows, every detail is considered. We work with artisans, gourmet chocolatiers, and fine scent makers to assemble an exquisite box that represents your care.
          </p>
        </div>
        <div className="relative rounded-3xl overflow-hidden border border-gold-champagne/30 shadow-luxury">
          <img
            src="https://images.unsplash.com/photo-1512909006721-3d6018887383?w=800&auto=format&fit=crop"
            alt="Hand-wrapping gifts"
            className="w-full object-cover aspect-[4/3]"
          />
        </div>
      </section>

      {/* Core Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-rose">Our Pillars</span>
          <h2 className="text-3xl font-bold text-charcoal font-serif">What Guides Us</h2>
          <div className="w-16 h-0.5 bg-gold mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v, i) => (
            <motion.div
              whileHover={{ y: -5 }}
              key={i}
              className="bg-white p-6 rounded-2xl border border-gold-champagne/20 shadow-luxury space-y-4"
            >
              <div className="bg-gold-champagne/10 p-3 rounded-xl w-fit">
                {v.icon}
              </div>
              <h3 className="font-bold text-sm text-charcoal">{v.title}</h3>
              <p className="text-xs text-gray-500 font-light leading-relaxed">{v.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
