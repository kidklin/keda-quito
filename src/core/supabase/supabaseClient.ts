import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://mjsumpuxhurlnckvernm.supabase.co";
const supabaseAnonKey = "sb_publishable_eSb4fKuLrrVywYn3iNqzGg_c22fBP0-";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);