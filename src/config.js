// Business rules: change these numbers in one place.
export const APP_NAME = 'JobNexa24';
export const SUPPORT_EMAIL = 'info@jobnexa24.com';
export const TAGLINE = 'Find • Apply • Grow';
// false: every student applies to unlimited jobs for free, and all plan / price screens are hidden.
// To bring the paid plan back: set true here AND in supabase/free-access.sql change free_limit 0 → 5, then run section 1 again.
export const SUBSCRIPTION_ENABLED = false;
export const FREE_APPLICATIONS = 5;
export const SUBSCRIPTION_PRICE = 199;
export const SUBSCRIPTION_DAYS = 30;
export const UPCOMING_DAYS = 7;
export const MAX_RESUME_KB = 1024;
