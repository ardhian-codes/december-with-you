// Nilai ini PUBLIK by design (anon key dilindungi RLS). JANGAN pernah isi service_role key di sini.
export const CONFIG = {
  SUPABASE_URL: "",       // contoh: https://abcdxyz.supabase.co
  SUPABASE_ANON_KEY: "",  // Project Settings → API → anon public
  EMAIL_DOMAIN: "december-with-you.app", // username → username@EMAIL_DOMAIN
  CAPSULE_FALLBACK: "2026-12-31T00:00:00+07:00",
  COUNTDOWN_TARGET: "2026-12-31T00:00:00+07:00"
};
