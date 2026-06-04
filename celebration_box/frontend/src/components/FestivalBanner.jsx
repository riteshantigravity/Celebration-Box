import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import CountdownTimer from './CountdownTimer';

export default function FestivalBanner({ campaign }) {
  if (!campaign) return null;

  const endDate = campaign.is_flash_deal && campaign.flash_end
    ? campaign.flash_end
    : campaign.end_date;

  const discountLabel = campaign.discount_type === 'flat'
    ? `Flat ₹${campaign.flat_discount} OFF`
    : `Up to ${campaign.discount_percentage}% OFF`;

  return (
    <section
      className="relative rounded-3xl overflow-hidden shadow-luxury-lg mx-4 sm:mx-6 lg:mx-8 max-w-7xl lg:mx-auto"
      style={{ borderColor: campaign.theme_color }}
    >
      <div className="absolute inset-0">
        <img
          src={campaign.banner_image_url || 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=1600'}
          alt={campaign.name}
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${campaign.theme_color}dd 0%, #2A0812ee 100%)`,
          }}
        />
      </div>

      <div className="relative z-10 px-6 py-10 md:py-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-4 max-w-xl text-white">
          <span className="inline-flex items-center gap-2 bg-white/15 border border-white/25 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest">
            <Sparkles className="h-4 w-4" />
            {campaign.is_flash_deal ? 'Flash Deal' : 'Festival Offer'}
          </span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold">{campaign.name}</h2>
          <p className="text-sm text-white/85 font-light leading-relaxed">{campaign.description}</p>
          <p className="text-gold-light font-bold text-lg">{discountLabel}</p>
          {campaign.coupon_code && (
            <p className="text-xs text-white/80">
              Use code <span className="font-mono font-bold bg-white/20 px-2 py-0.5 rounded">{campaign.coupon_code}</span> at checkout
            </p>
          )}
          <Link
            to={`/sale/${campaign.slug}`}
            className="inline-flex items-center gap-2 bg-white text-charcoal hover:bg-gold-light px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-colors"
          >
            Shop the Sale <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <CountdownTimer endDate={endDate} />
      </div>
    </section>
  );
}
