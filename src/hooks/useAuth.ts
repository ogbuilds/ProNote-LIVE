"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User, Session, AuthChangeEvent } from "@supabase/supabase-js";

interface AuthState {
    user: User | null;
    session: Session | null;
    isLoading: boolean;
}

export function useAuth() {
    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        session: null,
        isLoading: true,
    });

    const supabase = createClient();

    useEffect(() => {
        // Get initial session
        const getSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setAuthState({
                user: session?.user ?? null,
                session,
                isLoading: false,
            });
        };

        getSession();

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event: AuthChangeEvent, session: Session | null) => {
                setAuthState({
                    user: session?.user ?? null,
                    session,
                    isLoading: false,
                });
            }
        );

        return () => {
            subscription.unsubscribe();
        };
    }, [supabase.auth]);

    const signInWithEmail = useCallback(
        async (email: string) => {
            const { error } = await supabase.auth.signInWithOtp({
                email,
                options: {
                    emailRedirectTo: `${window.location.origin}/auth/callback`,
                },
            });
            return { error };
        },
        [supabase.auth]
    );

    const signOut = useCallback(async () => {
        const { error } = await supabase.auth.signOut();
        return { error };
    }, [supabase.auth]);

    return {
        user: authState.user,
        session: authState.session,
        isLoading: authState.isLoading,
        isAuthenticated: !!authState.user,
        signInWithEmail,
        signOut,
    };
}
