import { createBrowserClient } from "@supabase/ssr";

let supabaseClient: ReturnType<typeof createBrowserClient> | null = null;

export function createClient() {
    if (supabaseClient) return supabaseClient;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // Return null-safe client if env vars are not configured
    if (!supabaseUrl || !supabaseAnonKey) {
        console.warn("Supabase environment variables not configured. Auth features disabled.");
        // Return a mock client that won't throw
        return {
            auth: {
                getSession: async () => ({ data: { session: null }, error: null }),
                onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
                signInWithOtp: async () => ({ error: new Error("Supabase not configured") }),
                signOut: async () => ({ error: null }),
            },
            from: () => ({
                select: () => ({ data: [], error: null }),
                insert: () => ({ select: () => ({ single: () => ({ data: null, error: null }) }) }),
                delete: () => ({ eq: () => ({ error: null }) }),
                order: () => ({ data: [], error: null }),
            }),
        } as any;
    }

    supabaseClient = createBrowserClient(supabaseUrl, supabaseAnonKey);
    return supabaseClient;
}

export function isSupabaseConfigured(): boolean {
    return !!(
        process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
}
