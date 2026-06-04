import React from 'react';
import { Link } from 'react-router-dom';
import { Gift, Mail, Phone, MapPin, Instagram, Facebook, Twitter, Pin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-charcoal text-white pt-16 pb-8 border-t-2 border-gold">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Gift className="h-6 w-6 text-gold" />
              <span className="font-serif text-xl font-bold tracking-widest text-gold-champagne">
                Celebration <span className="text-gold">Box</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 font-light leading-relaxed">
              Curating luxury gift hampers and personalized surprise boxes filled with emotions, premium delicacies, and handcrafted aesthetics for your special milestones.
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="#" className="text-gray-400 hover:text-gold transition-colors duration-200"><Instagram className="h-5 w-5" /></a>
              <a href="#" className="text-gray-400 hover:text-gold transition-colors duration-200"><Facebook className="h-5 w-5" /></a>
              <a href="#" className="text-gray-400 hover:text-gold transition-colors duration-200"><Twitter className="h-5 w-5" /></a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-serif text-lg font-semibold mb-4 text-gold-rose">Explore Categories</h3>
            <ul className="space-y-2 text-sm text-gray-400 font-light">
              <li><Link to="/shop?category=birthday-gifts" className="hover:text-gold transition-colors duration-200">Birthday Surprise Boxes</Link></li>
              <li><Link to="/shop?category=anniversary-gifts" className="hover:text-gold transition-colors duration-200">Anniversary Hampers</Link></li>
              <li><Link to="/shop?category=wedding-hampers" className="hover:text-gold transition-colors duration-200">Wedding & Bridal Hampers</Link></li>
              <li><Link to="/shop?category=baby-shower-gifts" className="hover:text-gold transition-colors duration-200">Newborn Baby Showers</Link></li>
              <li><Link to="/shop?category=corporate-gifts" className="hover:text-gold transition-colors duration-200">Executive Corporate Hampers</Link></li>
              <li><Link to="/customizer" className="hover:text-gold transition-colors duration-200">Design Your Own Box</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-serif text-lg font-semibold mb-4 text-gold-rose">Help & Customer Support</h3>
            <ul className="space-y-2 text-sm text-gray-400 font-light">
              <li><Link to="/faq" className="hover:text-gold transition-colors duration-200">Frequently Asked Questions (FAQ)</Link></li>
              <li><Link to="/contact" className="hover:text-gold transition-colors duration-200">Contact Us</Link></li>
              <li><Link to="/about" className="hover:text-gold transition-colors duration-200">Our Story / Storytelling</Link></li>
              <li><Link to="/dashboard" className="hover:text-gold transition-colors duration-200">Track Gifting Order</Link></li>
              <li><a href="#" className="hover:text-gold transition-colors duration-200">Bulk & Custom Orders Query</a></li>
            </ul>
          </div>

          {/* Contact Details & Newsletter */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg font-semibold text-gold-rose">Get in Touch</h3>
            <ul className="space-y-2.5 text-sm text-gray-400 font-light">
              <li className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-gold flex-shrink-0" />
                <span>12 Gold Medal Lane, South Ext, New Delhi, India</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-gold flex-shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-gold flex-shrink-0" />
                <span>hello@celebrationbox.com</span>
              </li>
            </ul>

            <div className="pt-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gold mb-2">Subscribe to Offers</h4>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Your Email"
                  className="bg-charcoal-light text-xs text-white px-3 py-2 outline-none rounded-l-md w-full border border-gray-700 focus:border-gold"
                />
                <button className="bg-gold hover:bg-gold-dark text-charcoal px-3 py-2 text-xs font-semibold rounded-r-md transition-colors duration-200">
                  Join
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Banner */}
        <div className="border-t border-gray-800 pt-8 mt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 font-light space-y-4 md:space-y-0">
          <p>© {new Date().getFullYear()} Celebration Box Gifting Pvt Ltd. All rights reserved.</p>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-gold transition-colors duration-200">Privacy Policy</a>
            <a href="#" className="hover:text-gold transition-colors duration-200">Terms of Service</a>
            <a href="#" className="hover:text-gold transition-colors duration-200">Sitemap</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
