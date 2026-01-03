"use client";

import { useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useAppStore } from "@/stores/app-store";
import type { Template, HistoryItem, RewriteResponse, UserProfile } from "@/types";

interface DbTemplate {
    id: string;
    title: string;
    tags: string[] | null;
    message: string;
    audience: string | null;
    tone: string | null;
    channel: string | null;
    created_at: string;
}

interface DbHistory {
    id: string;
    input_message: string;
    input_audience: string | null;
    input_tone: string | null;
    input_channel: string | null;
    input_deadline: string | null;
    input_language: string | null;
    output_variant_a: string;
    output_variant_b: string;
    output_variant_c: string;
    output_word_count_a: number | null;
    output_assumptions: string | null;
    created_at: string;
}

export function useDbSync() {
    const { user, isAuthenticated } = useAuth();
    const {
        addTemplate: addLocalTemplate,
        addToHistory: addLocalHistory,
    } = useAppStore();

    const supabase = createClient();

    // Fetch templates from database
    const fetchTemplates = useCallback(async (): Promise<Template[]> => {
        if (!user) return [];

        const { data, error } = await supabase
            .from("templates")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error fetching templates:", error);
            return [];
        }

        return (data as DbTemplate[]).map((t) => ({
            id: t.id,
            title: t.title,
            tags: t.tags || [],
            message: t.message,
            audience: t.audience as Template["audience"],
            tone: t.tone as Template["tone"],
            channel: t.channel as Template["channel"],
            createdAt: t.created_at,
        }));
    }, [user, supabase]);

    // Fetch history from database
    const fetchHistory = useCallback(async (): Promise<HistoryItem[]> => {
        if (!user) return [];

        const { data, error } = await supabase
            .from("history")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(50);

        if (error) {
            console.error("Error fetching history:", error);
            return [];
        }

        return (data as DbHistory[]).map((h) => ({
            id: h.id,
            input: {
                message: h.input_message,
                audience: h.input_audience as HistoryItem["input"]["audience"],
                tone: h.input_tone as HistoryItem["input"]["tone"],
                channel: h.input_channel as HistoryItem["input"]["channel"],
                deadline: h.input_deadline || undefined,
                language: h.input_language || undefined,
            },
            output: {
                variantA: h.output_variant_a,
                variantB: h.output_variant_b,
                variantC: h.output_variant_c,
                meta: {
                    wordCountA: h.output_word_count_a || 0,
                    assumptions: h.output_assumptions || undefined,
                },
            },
            createdAt: h.created_at,
        }));
    }, [user, supabase]);

    // Save template to database
    const saveTemplate = useCallback(
        async (template: Omit<Template, "id" | "createdAt">) => {
            if (!user) {
                // If not logged in, save locally
                addLocalTemplate(template);
                return { success: true, local: true };
            }

            const { data, error } = await supabase
                .from("templates")
                .insert({
                    user_id: user.id,
                    title: template.title,
                    tags: template.tags,
                    message: template.message,
                    audience: template.audience,
                    tone: template.tone,
                    channel: template.channel,
                })
                .select()
                .single();

            if (error) {
                console.error("Error saving template:", error);
                return { success: false, error };
            }

            return { success: true, data };
        },
        [user, supabase, addLocalTemplate]
    );

    // Save to history in database
    const saveToHistory = useCallback(
        async (
            input: { message: string; audience?: string; tone?: string; channel?: string; deadline?: string; language?: string },
            output: RewriteResponse
        ) => {
            if (!user) {
                // If not logged in, save locally
                addLocalHistory(input as Parameters<typeof addLocalHistory>[0], output);
                return { success: true, local: true };
            }

            const { error } = await supabase.from("history").insert({
                user_id: user.id,
                input_message: input.message,
                input_audience: input.audience,
                input_tone: input.tone,
                input_channel: input.channel,
                input_deadline: input.deadline,
                input_language: input.language,
                output_variant_a: output.variantA,
                output_variant_b: output.variantB,
                output_variant_c: output.variantC,
                output_word_count_a: output.meta.wordCountA,
                output_assumptions: output.meta.assumptions,
            });

            if (error) {
                console.error("Error saving history:", error);
                return { success: false, error };
            }

            return { success: true };
        },
        [user, supabase, addLocalHistory]
    );

    // Delete template from database
    const deleteTemplate = useCallback(
        async (templateId: string) => {
            if (!user) return { success: false };

            const { error } = await supabase
                .from("templates")
                .delete()
                .eq("id", templateId);

            if (error) {
                console.error("Error deleting template:", error);
                return { success: false, error };
            }

            return { success: true };
        },
        [user, supabase]
    );

    // Fetch profile from database
    const fetchProfile = useCallback(async (): Promise<Partial<UserProfile> | null> => {
        if (!user) return null;

        const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

        if (error) {
            if (error.code !== "PGRST116") { // Not found is not necessarily an error
                console.error("Error fetching profile:", error);
            }
            return null;
        }

        return {
            role: data.role,
            industry: data.industry,
            signature: data.signature,
            defaultGoals: data.default_goals,
        };
    }, [user, supabase]);

    // Update profile in database
    const updateProfile = useCallback(
        async (profile: Partial<UserProfile>) => {
            if (!user) return { success: false };

            const { error } = await supabase
                .from("profiles")
                .upsert({
                    id: user.id,
                    role: profile.role,
                    industry: profile.industry,
                    signature: profile.signature,
                    default_goals: profile.defaultGoals,
                    updated_at: new Date().toISOString(),
                });

            if (error) {
                console.error("Error updating profile:", error);
                return { success: false, error };
            }

            return { success: true };
        },
        [user, supabase]
    );

    return {
        isAuthenticated,
        fetchTemplates,
        fetchHistory,
        fetchProfile,
        saveTemplate,
        saveToHistory,
        updateProfile,
        deleteTemplate,
    };
}
