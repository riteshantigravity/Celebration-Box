import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate API call
    setTimeout(() => {
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-gold-rose">Get in Touch</span>
        <h1 className="text-4xl font-bold font-serif text-charcoal leading-tight">We'd Love to Hear From You</h1>
        <p className="text-sm text-gray-500 font-light leading-relaxed">
          Questions about corporate gifting bulk orders, custom box styling, or tracking status? Write to us, and our concierge team will respond within 24 hours.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Info Sidebar */}
        <div className="lg:col-span-5 space-y-8 bg-charcoal text-white p-8 rounded-3xl border border-gold-champagne/10 shadow-luxury">
          <div className="space-y-3">
            <h2 className="text-2xl font-bold font-serif text-gold-light">Contact Information</h2>
            <p className="text-xs text-gray-300 font-light leading-relaxed">
              Reach out via phone, email, or visit our design studio in person.
            </p>
          </div>

          <div className="space-y-6 pt-4">
            <div className="flex items-start space-x-4">
              <div className="bg-gold-champagne/10 p-3 rounded-xl border border-gold-champagne/20">
                <Mail className="h-5 w-5 text-gold-light" />
              </div>
              <div>
                <h4 className="text-xs text-gray-400 uppercase tracking-widest">Email Us</h4>
                <a href="mailto:hello@celebrationbox.com" className="text-sm font-semibold hover:text-gold transition-colors">
                  hello@celebrationbox.com
                </a>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="bg-gold-champagne/10 p-3 rounded-xl border border-gold-champagne/20">
                <Phone className="h-5 w-5 text-gold-light" />
              </div>
              <div>
                <h4 className="text-xs text-gray-400 uppercase tracking-widest">Call Concierge</h4>
                <a href="tel:+919876543210" className="text-sm font-semibold hover:text-gold transition-colors">
                  +91 98765 43210
                </a>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="bg-gold-champagne/10 p-3 rounded-xl border border-gold-champagne/20">
                <MapPin className="h-5 w-5 text-gold-light" />
              </div>
              <div>
                <h4 className="text-xs text-gray-400 uppercase tracking-widest">Design Studio</h4>
                <p className="text-sm font-light text-gray-300 leading-relaxed">
                  102, Gold Crest Plaza, Linking Road,<br />
                  Santa Cruz West, Mumbai, MH - 400054
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="bg-gold-champagne/10 p-3 rounded-xl border border-gold-champagne/20">
                <Clock className="h-5 w-5 text-gold-light" />
              </div>
              <div>
                <h4 className="text-xs text-gray-400 uppercase tracking-widest">Studio Hours</h4>
                <p className="text-sm font-light text-gray-300">
                  Mon - Sat: 10:00 AM - 7:00 PM<br />
                  Sunday: Closed
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Container */}
        <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-gold-champagne/20 shadow-luxury">
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12 space-y-4"
            >
              <div className="bg-emerald-50 text-emerald-600 p-4 rounded-full w-fit mx-auto">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <h3 className="text-xl font-bold font-serif text-charcoal">Message Sent Successfully!</h3>
              <p className="text-xs text-gray-500 font-light max-w-sm mx-auto">
                Thank you for contacting Celebration Box. One of our gifting concierges will reach out to you shortly.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="bg-burgundy text-white text-xs font-semibold uppercase tracking-widest px-6 py-3 rounded-full hover:bg-burgundy-accent transition-all duration-200"
              >
                Send Another Message
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <h3 className="text-lg font-bold font-serif text-charcoal border-b border-gold-champagne/20 pb-4">
                Write to Our Concierge
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-rose text-charcoal"
                    placeholder="Enter your name"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-rose text-charcoal"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Subject</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-rose text-charcoal"
                  placeholder="e.g. Bulk Corporate Orders"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Message</label>
                <textarea
                  rows="4"
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-rose text-charcoal resize-none"
                  placeholder="How can we help make your celebration special?"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center space-x-2 bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-4 rounded-xl shadow-luxury transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>Send Message</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
