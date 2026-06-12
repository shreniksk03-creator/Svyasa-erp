import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Parse .env manually
const envPath = path.resolve(process.cwd(), '.env');
const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    env[parts[0].trim()] = parts.slice(1).join('=').trim();
  }
});

const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseKey = env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  console.log("Supabase URL:", supabaseUrl);
  
  // Try querying leave_requests
  const { data, error } = await supabase
    .from('leave_requests')
    .select('*')
    .limit(1);

  if (error) {
    console.error("Error querying leave_requests:", error);
  } else {
    console.log("leave_requests sample:", data);
  }
}

check();
