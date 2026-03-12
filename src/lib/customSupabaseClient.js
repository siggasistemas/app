import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rndlaeweplluvvgmoolw.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJuZGxhZXdlcGxsdXZ2Z21vb2x3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxMzcyNDMsImV4cCI6MjA4NzcxMzI0M30.h980trEmfK4LtXxdKOOARkI-CJfh-vLeaGEljYmRCGU';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
