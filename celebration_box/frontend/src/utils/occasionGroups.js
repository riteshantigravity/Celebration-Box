const OCCASION_GROUPS_KEY = 'celebration-box-occasion-groups';

export const DEFAULT_OCCASION_GROUPS = [
  {
    slug: 'personal-relationships',
    title: 'Personal & Relationships',
    subtitle: 'For the people and connections that shape daily life.',
    intro:
      'Thoughtful boxes for the people who matter most: partners, friends, siblings, and the “just because” moments in between.',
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
    featured: [
      { name: 'Personalized photo frame', hint: 'Keeps a memory close and adds a sentimental touch.' },
      { name: 'Luxury chocolates', hint: 'A classic sweet gesture for love, thanks, and celebration.' },
      { name: 'Scented candle', hint: 'Creates a warm, romantic unboxing experience.' },
      { name: 'Couple mug set', hint: 'Fun, practical, and easy to personalize for pairs.' },
      { name: 'Greeting card + note', hint: 'Pairs nicely with apology, thank-you, or surprise gifts.' },
      { name: 'Mini flower bouquet', hint: 'Simple, beautiful, and universally appreciated.' },
    ],
  },
  {
    slug: 'family-life-moments',
    title: 'Family & Life Moments',
    subtitle: 'Thoughtful gifts for family milestones, new beginnings, and home celebrations.',
    intro:
      'Warm gifting for family milestones, new beginnings, home celebrations, and everyday togetherness.',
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
    featured: [
      { name: 'Baby blanket', hint: 'A practical and thoughtful staple for new arrivals.' },
      { name: 'Plush soft toy', hint: 'Adds an adorable “aww” factor to baby and family gifting.' },
      { name: 'Memory box', hint: 'Great for preserving firsts, cards, and keepsakes.' },
      { name: 'Fresh flowers', hint: 'A gentle, celebratory touch for housewarmings and showers.' },
      { name: 'Tea-time hamper', hint: 'Comforting and easy to share with the family.' },
      { name: 'Decor candle', hint: 'Ideal for home moments and welcoming spaces.' },
    ],
  },
  {
    slug: 'achievement-success',
    title: 'Achievement & Success',
    subtitle: 'Celebrate promotions, launches, results, and every meaningful win.',
    intro:
      'Celebrate work wins, academic milestones, and brave new chapters with gifts that feel earned.',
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
    featured: [
      { name: 'Congratulations card', hint: 'A simple, meaningful way to mark a big win.' },
      { name: 'Desk plant', hint: 'A cheerful gift for a new job or office milestone.' },
      { name: 'Treat box', hint: 'Chocolate, cookies, or gourmet snacks for instant celebration.' },
      { name: 'Desk organizer', hint: 'Useful for promotion, startup, or office gifting.' },
      { name: 'Photo keepsake frame', hint: 'Perfect for graduation and farewell memories.' },
      { name: 'Gift voucher', hint: 'Flexible when you want the recipient to choose.' },
    ],
  },
  {
    slug: 'care-luxury',
    title: 'Care & Luxury',
    subtitle: 'A premium space for comfort, wellness, corporate, and sweet surprise gifting.',
    intro:
      'A calm, premium space for comfort, care, appreciation, and sweet surprise gifting.',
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
    featured: [
      { name: 'Self-care hamper', hint: 'A balanced mix of comfort and pampering essentials.' },
      { name: 'Herbal tea set', hint: 'Inspired by classic care-package gifting.' },
      { name: 'Soft blanket', hint: 'A cozy, comforting item for get-well and recovery moments.' },
      { name: 'Luxury chocolates', hint: 'Makes premium gifting feel indulgent and complete.' },
      { name: 'Wellness candle', hint: 'Brings calm to stress-relief and self-care boxes.' },
      { name: 'VIP welcome kit', hint: 'A polished choice for corporate and client gifting.' },
    ],
  },
];

export function getOccasionGroups() {
  try {
    const stored = localStorage.getItem(OCCASION_GROUPS_KEY);
    if (!stored) return DEFAULT_OCCASION_GROUPS;
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_OCCASION_GROUPS;
  } catch {
    return DEFAULT_OCCASION_GROUPS;
  }
}

export function saveOccasionGroups(groups) {
  localStorage.setItem(OCCASION_GROUPS_KEY, JSON.stringify(groups));
}

export function resetOccasionGroups() {
  localStorage.removeItem(OCCASION_GROUPS_KEY);
}
