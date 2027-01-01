const SUPABASE_URL = "https://gnnlhrcqqbrxkvzxajlk.supabase.co";
const SUPABASE_KEY = "sb_publishable_lB--uCtfoOoCH2-wYoBYHw_C6H3SmvB";

window.db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
window.DC_READY = window.db.from("projects").select("*").eq("published", true)
  .order("created_at", { ascending: false })
  .then(({ data, error }) => { if (error) console.error(error); return data || []; });
