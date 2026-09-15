import { createClient } from "@supabase/supabase-js";

// Credenciais públicas (publishable key) — seguras para uso no navegador.
// A chave service_role NUNCA deve ser usada aqui.
const SUPABASE_URL = "https://sntgsmlvfycnabtarfse.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_6dvVU3iU3RDsaSsT5KyIDw_RcR8-i90";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false },
  global: {
    fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      // Chaves no formato sb_ não são JWTs; enviar apenas como apikey.
      if (headers.get("Authorization") === `Bearer ${SUPABASE_PUBLISHABLE_KEY}`) {
        headers.delete("Authorization");
      }
      headers.set("apikey", SUPABASE_PUBLISHABLE_KEY);
      return fetch(input, { ...init, headers });
    },
  },
});
