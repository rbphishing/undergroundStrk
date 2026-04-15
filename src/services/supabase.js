import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';

export const supabase = createClient(config.SUPABASE_URL, config.SUPABASE_KEY);
export const STORAGE_BUCKET = config.STORAGE_BUCKET;
