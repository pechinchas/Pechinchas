console.log(
  "URL do Supabase encontrada:",
  import.meta.env.VITE_SUPABASE_URL
);

console.log(
  "Chave pública encontrada:",
  Boolean(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)
);

import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL;

const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
