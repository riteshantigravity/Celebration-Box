import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqs = [
    {
      category: "Customization & Design",
      q: "How does the custom box builder work?",
      a: "Our Premium Hamper Customizer lets you create a package from scratch in 3 simple steps: 1) Select your Box Style (e.g. Velvet Drawer Box or Classic Pine Box), 2) Pick your wrapping accessories (Gold card message, satin ribbon color, and upload a Polaroid photo), and 3) Add premium gourmet fillings. The total cost calculates in real time as you add or remove items."
    },
    {
      category: "Customization & Design",
      q: "Can I upload any photo for the Polaroid print?",
      a: "Yes! You can upload any JPEG or PNG image from your mobile device or computer. We crop it to a classic square Polaroid ratio and print it on high-grade glossy paper to place inside your selected gift hamper."
    },
    {
      category: "Shipping & Delivery",
      q: "How long does delivery take?",
      a: "Standard hampers are dispatched within 24 hours. Custom boxes take 24-48 hours to design and curate. Shipping takes 2-4 business days for major metro cities and 5-7 business days for rest of India. We also offer express shipping options at checkout."
    },
    {
      category: "Shipping & Delivery",
      q: "Do you ship internationally?",
      a: "Currently, we only ship across India. We plan to launch international shipping to selected countries soon. Stay tuned!"
    },
    {
      category: "Corporate & Bulk Orders",
      q: "Can we add our company logo to the hampers?",
      a: "Absolutely. For bulk corporate orders (minimum 15 boxes), we offer custom branded ribbons, engraved wooden pine lids, and customized cards with corporate messages. Please reach out to us via our Contact Page or email us directly at corporate@celebrationbox.com."
    },
    {
      category: "Payments & Security",
      q: "What payment methods do you accept?",
      a: "We support all major payment types including UPI (Google Pay, PhonePe, Paytm), Net Banking, Debit/Credit Cards (Visa, Mastercard, RuPay, Amex), and leading digital wallets. All transactions are securely processed through our encrypted payment gateways."
    },
    {
      category: "Returns & Exchanges",
      q: "Can I cancel or refund my order?",
      a: "Since many of our boxes contain personalized prints, custom messages, or food items, we cannot accept returns or cancellations once order curation begins. However, if any item arrives damaged, please contact us within 24 hours of delivery with pictures/unboxing video, and we will issue a free replacement."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-gold-rose">Help Center</span>
        <h1 className="text-4xl font-bold font-serif text-charcoal leading-tight">Frequently Asked Questions</h1>
        <div className="w-16 h-0.5 bg-gold mx-auto" />
      </div>

      <div className="space-y-4">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className="bg-white border border-gold-champagne/20 rounded-2xl overflow-hidden shadow-luxury transition-all duration-200"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
              >
                <div className="space-y-1 pr-4">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-gold-rose">
                    {faq.category}
                  </span>
                  <h3 className="text-xs font-bold text-charcoal tracking-wide flex items-center">
                    <HelpCircle className="h-4 w-4 mr-2 text-gold-champagne flex-shrink-0" />
                    {faq.q}
                  </h3>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 text-gold flex-shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-gold-champagne flex-shrink-0" />
                )}
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="px-6 pb-6 pt-1 text-xs font-light text-gray-600 leading-relaxed border-t border-gold-champagne/10">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div className="bg-cream-dark/30 rounded-3xl p-8 border border-gold-champagne/20 text-center space-y-4">
        <h3 className="font-bold text-sm text-charcoal">Still have questions?</h3>
        <p className="text-xs text-gray-500 font-light max-w-md mx-auto leading-relaxed">
          If you didn't find what you were looking for, please drop us a message. Our team is always ready to assist you.
        </p>
        <a
          href="/contact"
          className="inline-block bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest px-6 py-3 rounded-full shadow-luxury transition-all duration-200"
        >
          Contact Support
        </a>
      </div>

    </div>
  );
}
