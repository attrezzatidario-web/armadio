import { createClient } from '@supabase/supabase-js'

// Stesso progetto dell'app Casa (e stesso accesso). La chiave e' pubblica: i permessi sono nel database.
export const server = createClient('https://xvoevsgrfhztmpwgeath.supabase.co', 'sb_publishable_PyHcZXoldlZpGQb8pkmPbw_Gnl9Adh3')
