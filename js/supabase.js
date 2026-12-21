
/* BROOKS AIR — SUPABASE CONNECTION */

import { createClient } from
    "https://esm.sh/@supabase/supabase-js@2";

import {
    SUPABASE_URL,
    SUPABASE_ANON_KEY
} from "./config.js";

if (
    !SUPABASE_URL ||
    !SUPABASE_ANON_KEY ||
    SUPABASE_ANON_KEY.startsWith("sb_publishable__5Xqt-fkVZGj21R673KP1g_XgzJdrAx")
) {
    console.error(
        "BROOKS AIR: Erreur Serveur."
    );
}

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

export async function testSupabaseConnection() {
    const { error } = await supabase
        .from("categories")
        .select("id")
        .limit(1);

    if (error) {
        console.error("Supabase connection error:", error.message);
        return false;
    }

    console.log("BROOKS AIR: Supabase connected successfully.");
    return true;
}
