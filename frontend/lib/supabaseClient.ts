import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://hukwgkajrehchsvsnztj.supabase.co'
const supabaseKey = 'sb_publishable_9J6LT0Ei73FZceMQXHijzQ_hddsek7T'

export const supabase = createClient(supabaseUrl, supabaseKey)