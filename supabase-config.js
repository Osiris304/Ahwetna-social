import { createClient } from 
'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://woxriomodrujienzsgqb.supabase.co';

const SUPABASE_KEY = 'ضع_المفتاح_العام_هنا';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
