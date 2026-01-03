import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    });

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // Skip if Supabase is not configured or in a non-Node environment that might crash
    if (!supabaseUrl || !supabaseAnonKey) {
        return supabaseResponse;
    }

    try {
        const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    );
                    supabaseResponse = NextResponse.next({
                        request,
                    });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    );
                },
            },
        });

        // Refresh session if expired - this is why we use middleware
        // wrapped in try-catch to prevent 500s on network/config issues
        await supabase.auth.getUser();

        return supabaseResponse;
    } catch (e) {
        console.error("Middleware Supabase Error:", e);
        return supabaseResponse;
    }
}
