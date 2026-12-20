// Business rules: change these numbers in one place.
export const APP_NAME = 'JobNexa24';
export const SUPPORT_EMAIL = 'jobnexa24@gmail.com';
export const TAGLINE = 'Find • Apply • Grow';
// false: every student applies to unlimited jobs for free, and all plan / price screens are hidden.
// To bring the paid plan back: set true here AND in supabase/free-access.sql change free_limit 0 → 5, then run section 1 again.
export const SUBSCRIPTION_ENABLED = false;
export const FREE_APPLICATIONS = 5;
export const SUBSCRIPTION_PRICE = 199;
export const SUBSCRIPTION_DAYS = 30;
export const UPCOMING_DAYS = 7;
export const MAX_RESUME_KB = 1024;
// Public half of the phone-notification key (safe to share). The private half is VAPID_PRIVATE_KEY in Vercel.
export const VAPID_PUBLIC_KEY = 'BKZJx-LoIyphfouAmhCGxb_X9V7ni6bQf_u_kuu6ZZBlbOAgW00ULGOHJw2kYdE9tItrYzSYKB0z03CsFF45jIA';
