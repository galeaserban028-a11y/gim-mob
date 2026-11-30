window.ATELIA_CONFIG = {
  aiUrl: 'https://atelia-ai.galeaserban028.workers.dev',
  // cheie publică (publishable) — sigură în browser; datele sunt protejate de regulile RLS din backend/supabase.sql
  supabase: {
    url: 'https://kfgogdakhelzedjgbjms.supabase.co',
    anon: 'sb_publishable_Kq_T6F_K6_xdNS7jRtK7Cw_i0a43TjH'
  },
  // linkuri de plată Stripe (publice). Gol = butonul apare ca „În curând”.
  stripe: {
    proM: 'https://buy.stripe.com/7sYbJ0ciXdxD2C38Y30Jq06',   // Pro 29 €/lună
    proY: 'https://buy.stripe.com/14AbJ04Qv9hn6Sj4HN0Jq07',   // Pro 290 €/an
    atM: 'https://buy.stripe.com/cNieVc5Uz79f1xZ1vB0Jq08',   // Atelier 59 €/lună
    atY: 'https://buy.stripe.com/cNiaEW82H9hn7Wn7TZ0Jq09',   // Atelier 590 €/an
    portal: 'https://billing.stripe.com/p/login/aFaeVc1EjalrekL3DJ0Jq00'   // portal clienți (anulare)
  }
};
