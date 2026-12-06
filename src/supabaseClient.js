import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://vihayidxsxhzbvzfqpxa.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_im4gwRVhDz4RaWAwNPP9TQ_tepP8rMc';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
