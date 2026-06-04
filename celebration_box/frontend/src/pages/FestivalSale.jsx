import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { festivalsApi } from '../utils/api';
import GiftCard from '../components/GiftCard';
import CountdownTimer from '../components/CountdownTimer';
import { Tag, ArrowLeft } from 'lucide-react';

export default function FestivalSale() {
  const { slug } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await festivalsApi.getBySlug(slug);
        setCampaign(res.data);
      } catch (err) {
        setError('This festival sale is not available.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex justify-center">
        <div className="h-10 w-10 border-4 border-burgundy border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-burgundy">{error || 'Campaign not found'}</p>
        <Link to="/" className="text-sm underline">Back to home</Link>
      </div>
    );
  }

  const endDate = campaign.is_flash_deal && campaign.flash_end
    ? campaign.flash_end
    : campaign.end_date;

  return (
    <div className="space-y-10 pb-16">
      <section
        className="relative min-h-[40vh] flex items-end"
        style={{ background: `linear-gradient(135deg, ${campaign.theme_color}33, #FCF9F2)` }}
      >
        {campaign.banner_image_url && (
          <img
            src={campaign.banner_image_url}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
        )}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
          <Link to="/" className="inline-flex items-center gap-1 text-xs text-burgundy mb-4 hover:underline">
            <ArrowLeft className="h-3 w-3" /> Home
          </Link>
          <h1 className="font-serif text-4xl font-bold text-charcoal">{campaign.name}</h1>
          <p className="text-sm text-gray-600 mt-2 max-w-2xl">{campaign.description}</p>
          <div className="mt-6 flex flex-wrap items-end gap-8">
            {campaign.coupon_code && (
              <div className="flex items-center gap-2 bg-burgundy/10 border border-burgundy/20 px-4 py-2 rounded-xl">
                <Tag className="h-4 w-4 text-burgundy" />
                <span className="text-sm">Code: <strong>{campaign.coupon_code}</strong></span>
              </div>
            )}
            <CountdownTimer endDate={endDate} label="Ends in" />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-serif text-2xl font-semibold text-charcoal mb-6">Featured for {campaign.name}</h2>
        {campaign.products?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {campaign.products.map((p) => (
              <GiftCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No products in this campaign yet.</p>
        )}
      </section>
    </div>
  );
}
