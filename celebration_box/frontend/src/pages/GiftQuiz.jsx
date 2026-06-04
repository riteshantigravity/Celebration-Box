import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { recommendationsApi } from '../utils/api';
import GiftCard from '../components/GiftCard';
import { Search, Gift, ChevronLeft, PartyPopper, ListChecks } from 'lucide-react';
import { motion } from 'framer-motion';

const PERSONAL_OCCASIONS = [
  'Birthday',
  'Anniversary',
  'Wedding',
  'Baby Shower',
  "Valentine's Day",
];

const CORPORATE_OCCASIONS = ['Corporate Gifting'];

/** Indian & widely celebrated festivals — shown only under Festive Occasion */
const INDIAN_FESTIVALS = [
  { id: 'diwali', name: 'Diwali', note: 'Festival of Lights' },
  { id: 'holi', name: 'Holi', note: 'Festival of Colors' },
  { id: 'raksha-bandhan', name: 'Raksha Bandhan', note: 'Sibling bond' },
  { id: 'eid', name: 'Eid', note: 'Eid celebrations' },
  { id: 'christmas', name: 'Christmas', note: 'Holiday season' },
  { id: 'new-year', name: 'New Year', note: 'Fresh beginnings' },
  { id: 'mothers-day', name: "Mother's Day", note: 'Honour mom' },
  { id: 'fathers-day', name: "Father's Day", note: 'Honour dad' },
  { id: 'friendship-day', name: 'Friendship Day', note: 'Celebrate friends' },
  { id: 'ganesh-chaturthi', name: 'Ganesh Chaturthi', note: 'Ganesh Utsav' },
  { id: 'navratri', name: 'Navratri', note: 'Nine nights' },
  { id: 'durga-puja', name: 'Durga Puja', note: 'Durga celebrations' },
  { id: 'onam', name: 'Onam', note: 'Kerala harvest' },
  { id: 'pongal', name: 'Pongal', note: 'Harvest festival' },
  { id: 'karwa-chauth', name: 'Karwa Chauth', note: 'Spousal love' },
];

const RELATIONSHIPS = ['Wife', 'Husband', 'Mother', 'Father', 'Friend', 'Colleague', 'Child'];
const EMOTIONS = ['Romantic', 'Luxury', 'Funny', 'Emotional', 'Cute', 'Professional'];

export default function GiftQuiz() {
  const [step, setStep] = useState(0);
  const [showFestivalPicker, setShowFestivalPicker] = useState(false);
  const [form, setForm] = useState({
    occasion: '',
    occasion_type: '', // personal | festive | corporate
    budget: '',
    relationship: '',
    emotion: '',
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const quizSteps = [
    { id: 'occasion', title: 'What is the occasion?' },
    { id: 'relationship', title: 'Who is it for?', field: 'relationship', options: RELATIONSHIPS },
    { id: 'emotion', title: 'What feeling should the gift convey?', field: 'emotion', options: EMOTIONS },
    { id: 'budget', title: 'What is your budget (₹)?', field: 'budget', type: 'number' },
  ];

  const current = quizSteps[step];
  const occasionLabel =
    form.occasion_type === 'festive'
      ? `${form.occasion} (Festive Occasion)`
      : form.occasion;

  const selectPersonalOrCorporate = (value, type) => {
    setShowFestivalPicker(false);
    setForm({ ...form, occasion: value, occasion_type: type });
  };

  const selectFestival = (festival) => {
    setForm({ ...form, occasion: festival.name, occasion_type: 'festive' });
    setShowFestivalPicker(false);
  };

  const canProceedFromOccasion = Boolean(form.occasion);

  const submitQuiz = async () => {
    setLoading(true);
    setSearched(true);
    try {
      const payload = {
        occasion: form.occasion || undefined,
        relationship: form.relationship || undefined,
        recipient_type: form.relationship || undefined,
        emotion: form.emotion?.toLowerCase() || undefined,
        budget: form.budget ? parseFloat(form.budget) : undefined,
      };
      const res = await recommendationsApi.get(payload);
      setResults(res.data);
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const resetQuiz = () => {
    setSearched(false);
    setStep(0);
    setShowFestivalPicker(false);
    setForm({ occasion: '', occasion_type: '', budget: '', relationship: '', emotion: '' });
  };

  const renderOccasionStep = () => {
    if (showFestivalPicker) {
      return (
        <div className="space-y-5">
          <button
            type="button"
            onClick={() => {
              setShowFestivalPicker(false);
              setForm({ ...form, occasion: '', occasion_type: '' });
            }}
            className="inline-flex items-center gap-1 text-xs text-burgundy hover:underline"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Back to all occasions
          </button>
          <div className="flex items-center gap-2 text-gold-rose">
            <PartyPopper className="h-5 w-5" />
            <p className="text-sm font-medium text-charcoal">Choose your festival</p>
          </div>
          <p className="text-xs text-gray-500 font-light">
            Festive Occasion — pick the celebration you are shopping for.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {INDIAN_FESTIVALS.map((festival) => (
              <button
                key={festival.id}
                type="button"
                onClick={() => selectFestival(festival)}
                className={`text-left p-4 rounded-2xl border transition-all ${
                  form.occasion === festival.name
                    ? 'bg-burgundy text-white border-burgundy shadow-md'
                    : 'bg-cream border-gold-champagne/40 text-charcoal hover:border-burgundy hover:shadow-sm'
                }`}
              >
                <span className="block text-sm font-semibold leading-tight">{festival.name}</span>
                <span
                  className={`block text-[10px] mt-1 ${
                    form.occasion === festival.name ? 'text-white/80' : 'text-gray-400'
                  }`}
                >
                  {festival.note}
                </span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <p className="text-xs text-gray-500 font-light">Select a life celebration, a festive occasion, or corporate gifting.</p>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gold-rose mb-2">Life celebrations</p>
          <div className="flex flex-wrap gap-2">
            {PERSONAL_OCCASIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => selectPersonalOrCorporate(opt, 'personal')}
                className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider border transition-all ${
                  form.occasion === opt
                    ? 'bg-burgundy text-white border-burgundy'
                    : 'bg-cream border-gold-champagne/40 text-charcoal hover:border-burgundy'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gold-rose mb-2">Festive occasion</p>
          <button
            type="button"
            onClick={() => {
              setShowFestivalPicker(true);
              setForm({ ...form, occasion: '', occasion_type: 'festive' });
            }}
            className={`w-full sm:w-auto px-6 py-3 rounded-2xl text-left border-2 transition-all flex items-center gap-3 ${
              form.occasion_type === 'festive' && form.occasion
                ? 'border-burgundy bg-burgundy/5'
                : showFestivalPicker || form.occasion_type === 'festive'
                  ? 'border-burgundy bg-burgundy text-white'
                  : 'border-gold-champagne/50 bg-gradient-to-r from-gold-champagne/20 to-cream hover:border-burgundy'
            }`}
          >
            <PartyPopper className="h-5 w-5 shrink-0" />
            <span>
              <span className="block text-sm font-bold uppercase tracking-wider">Festive Occasion</span>
              <span className={`block text-[10px] mt-0.5 font-normal normal-case ${
                form.occasion_type === 'festive' && form.occasion ? 'text-burgundy' : 'opacity-80'
              }`}>
                {form.occasion_type === 'festive' && form.occasion
                  ? `Selected: ${form.occasion} — tap to change`
                  : 'Diwali, Holi, Rakhi, Eid & more Indian festivals'}
              </span>
            </span>
          </button>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gold-rose mb-2">Corporate</p>
          <div className="flex flex-wrap gap-2">
            {CORPORATE_OCCASIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => selectPersonalOrCorporate(opt, 'corporate')}
                className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider border transition-all ${
                  form.occasion === opt
                    ? 'bg-burgundy text-white border-burgundy'
                    : 'bg-cream border-gold-champagne/40 text-charcoal hover:border-burgundy'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-2 text-gold-rose text-xs font-semibold uppercase tracking-widest">
          <ListChecks className="h-4 w-4" /> Find a Gift
        </span>
        <h1 className="font-serif text-3xl font-bold text-charcoal">You know what you need</h1>
        <p className="text-sm text-gray-500 font-light max-w-lg mx-auto">
          Pick the occasion, recipient, feeling, and budget — we'll show matching hampers in a few clear steps. No AI required.
        </p>
        <p className="text-xs text-burgundy/80">
          Want AI suggestions instead?{' '}
          <Link to="/smart-finder" className="underline font-semibold hover:text-burgundy">
            Try Smart Finder →
          </Link>
        </p>
      </div>

      {!searched && (
        <motion.div
          key={`${step}-${showFestivalPicker}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-3xl p-8 border border-gold-champagne/30 shadow-luxury space-y-6"
        >
          <h2 className="font-serif text-xl text-charcoal">
            {step === 0 && showFestivalPicker ? 'Select your festival' : current.title}
          </h2>

          {step === 0 ? (
            renderOccasionStep()
          ) : current.type === 'number' ? (
            <input
              type="number"
              min="500"
              step="100"
              placeholder="e.g. 2500"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              className="w-full border border-gold-champagne/40 rounded-xl px-4 py-3 text-sm"
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {current.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setForm({ ...form, [current.field]: opt })}
                  className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider border transition-all ${
                    form[current.field] === opt
                      ? 'bg-burgundy text-white border-burgundy'
                      : 'bg-cream border-gold-champagne/40 text-charcoal hover:border-burgundy'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          <div className="flex justify-between pt-4">
            <button
              type="button"
              disabled={step === 0 && !showFestivalPicker}
              onClick={() => {
                if (step === 0 && showFestivalPicker) {
                  setShowFestivalPicker(false);
                  setForm({ ...form, occasion: '', occasion_type: '' });
                } else {
                  setStep(step - 1);
                }
              }}
              className="text-xs text-gray-500 disabled:opacity-30"
            >
              Back
            </button>
            {step < quizSteps.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                disabled={step === 0 ? !canProceedFromOccasion : !form[current.field]}
                className="bg-burgundy text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest disabled:opacity-40"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={submitQuiz}
                disabled={!form.budget}
                className="bg-gold text-charcoal px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-2"
              >
                <Search className="h-4 w-4" /> See Gifts
              </button>
            )}
          </div>
        </motion.div>
      )}

      {loading && (
        <div className="flex justify-center py-12">
          <div className="h-10 w-10 border-4 border-burgundy border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {searched && !loading && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl text-charcoal">Gifts matching your choices</h2>
              {occasionLabel && (
                <p className="text-xs text-gray-500 mt-1">
                  For <span className="text-burgundy font-semibold">{occasionLabel}</span>
                  {form.relationship && ` · ${form.relationship}`}
                  {form.emotion && ` · ${form.emotion}`}
                </p>
              )}
            </div>
            <button type="button" onClick={resetQuiz} className="text-xs text-burgundy underline">
              Retake quiz
            </button>
          </div>
          {results.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((p) => (
                <GiftCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 space-y-4">
              <Gift className="h-12 w-12 text-gold-rose mx-auto opacity-50" />
              <p className="text-gray-500 text-sm">No exact matches — try a higher budget or browse the shop.</p>
              <Link
                to="/shop"
                className="inline-block bg-burgundy text-white px-6 py-3 rounded-full text-xs font-bold uppercase"
              >
                Browse Shop
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
