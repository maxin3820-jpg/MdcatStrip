import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://afgcakqixnvtixbzrsuu.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const plans = [
  {
    slug:        'free',
    name:        'Free',
    price:       0,
    period:      'month',
    description: 'Forever free',
    features:    [
      '5 MCQs per subject',
      '2 past papers (2022–2023)',
      'Instant answer feedback',
      'Session score summary',
    ],
    is_popular: false,
    is_active:  true,
  },
  {
    slug:        'pro',
    name:        'Pro',
    price:       999,
    period:      'month',
    description: 'per month',
    features:    [
      'Unlimited MCQs — all subjects',
      'All past papers (2018–2023)',
      'Timed exam simulation',
      'Detailed performance analytics',
      'Weak topic identification',
      'Priority support',
    ],
    is_popular: true,
    is_active:  true,
  },
  {
    slug:        'annual',
    name:        'Annual',
    price:       7999,
    period:      'year',
    description: 'Save Rs 3,989 vs monthly',
    features:    [
      'Everything in Pro',
      '12 months access',
      'Downloadable PDF notes',
      'Chapter-wise tests',
      'Mock MDCAT exams',
      '1-on-1 doubt sessions',
    ],
    is_popular: false,
    is_active:  true,
  },
];

const { error } = await supabase.from('pricing_plans').upsert(plans, { onConflict: 'slug' });

if (error) {
  console.error('Failed to seed plans:', error.message);
} else {
  console.log('✅ Seeded 3 pricing plans (Free, Pro, Annual)');
}
