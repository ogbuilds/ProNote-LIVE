import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
    Audience,
    Tone,
    Channel,
    RewriteResponse,
    Template,
    HistoryItem,
    AppOptions,
    UserProfile,
    DEFAULT_TEMPLATES,
} from "@/types";
import { generateId } from "@/lib/utils";

interface AppState {
    // Input state
    message: string;
    setMessage: (message: string) => void;

    // Options
    options: AppOptions;
    setAudience: (audience: Audience) => void;
    setTone: (tone: Tone) => void;
    setChannel: (channel: Channel) => void;
    setDeadline: (deadline: string | null) => void;
    setLanguage: (language: string) => void;

    // Output state
    output: RewriteResponse | null;
    setOutput: (output: RewriteResponse | null) => void;
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
    error: string | null;
    setError: (error: string | null) => void;

    // History
    history: HistoryItem[];
    setHistory: (history: HistoryItem[]) => void;
    addToHistory: (input: { message: string } & Partial<AppOptions>, output: RewriteResponse) => void;
    clearHistory: () => void;
    loadFromHistory: (item: HistoryItem) => void;

    // Templates
    templates: Template[];
    setTemplates: (templates: Template[]) => void;
    addTemplate: (template: Omit<Template, "id" | "createdAt">) => void;
    removeTemplate: (id: string) => void;
    loadTemplate: (template: Template) => void;
    seedDefaultTemplates: () => void;

    // User Settings
    userProfile: UserProfile;
    setUserProfile: (profile: Partial<UserProfile>) => void;
    showSettings: boolean;
    toggleSettings: () => void;

    // UI state
    showHistory: boolean;
    toggleHistory: () => void;
    copiedVariant: string | null;
    setCopiedVariant: (variant: string | null) => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            // Input state
            message: "",
            setMessage: (message) => set({ message }),

            // Options
            options: {
                audience: "client",
                tone: "neutral",
                channel: "email",
                deadline: null,
                language: "en",
            },
            setAudience: (audience) =>
                set((state) => ({ options: { ...state.options, audience } })),
            setTone: (tone) =>
                set((state) => ({ options: { ...state.options, tone } })),
            setChannel: (channel) =>
                set((state) => ({ options: { ...state.options, channel } })),
            setDeadline: (deadline) =>
                set((state) => ({ options: { ...state.options, deadline } })),
            setLanguage: (language) =>
                set((state) => ({ options: { ...state.options, language } })),

            // User Settings
            userProfile: {
                role: "Professional",
                industry: "General",
                signature: "",
                defaultGoals: "Be clear and concise.",
            },
            setUserProfile: (profile) =>
                set((state) => ({ userProfile: { ...state.userProfile, ...profile } })),
            showSettings: false,
            toggleSettings: () => set((state) => ({ showSettings: !state.showSettings })),

            // Output state
            output: null,
            setOutput: (output) => set({ output }),
            isLoading: false,
            setIsLoading: (isLoading) => set({ isLoading }),
            error: null,
            setError: (error) => set({ error }),

            // History
            history: [],
            setHistory: (history) => set({ history }),
            addToHistory: (input, output) => {
                const item: HistoryItem = {
                    id: generateId(),
                    input: {
                        message: input.message,
                        audience: input.audience,
                        tone: input.tone,
                        channel: input.channel,
                        deadline: input.deadline ?? undefined,
                        language: input.language,
                    },
                    output,
                    createdAt: new Date().toISOString(),
                };

                set((state) => ({
                    history: [item, ...state.history].slice(0, 50), // Keep last 50
                }));
            },
            clearHistory: () => set({ history: [] }),
            loadFromHistory: (item) => {
                set({
                    message: item.input.message,
                    options: {
                        audience: item.input.audience || "client",
                        tone: item.input.tone || "neutral",
                        channel: item.input.channel || "email",
                        deadline: item.input.deadline || null,
                        language: item.input.language || "en",
                    },
                    output: item.output,
                });
            },

            // Templates
            templates: [],
            setTemplates: (templates) => set({ templates }),
            addTemplate: (template) => {
                const newTemplate: Template = {
                    ...template,
                    id: generateId(),
                    createdAt: new Date().toISOString(),
                };
                set((state) => ({
                    templates: [newTemplate, ...state.templates],
                }));
            },
            removeTemplate: (id) => {
                set((state) => ({
                    templates: state.templates.filter((t) => t.id !== id),
                }));
            },
            loadTemplate: (template) => {
                set({
                    message: template.message,
                    options: {
                        audience: template.audience || "client",
                        tone: template.tone || "neutral",
                        channel: template.channel || "email",
                        deadline: null,
                        language: "en",
                    },
                });
            },
            seedDefaultTemplates: () => {
                const state = get();
                if (state.templates.length === 0) {
                    const defaultTemplates = [
                        {
                            title: "Project Update",
                            tags: ["status", "progress"],
                            message: "Update on the project: [describe progress]. Next steps: [action items]. Expected completion: [date].",
                            audience: "client" as Audience,
                            tone: "neutral" as Tone,
                            channel: "email" as Channel,
                        },
                        {
                            title: "Handoff/Delivery",
                            tags: ["delivery", "handoff"],
                            message: "Delivery is complete. [Describe what was delivered]. Please review and confirm receipt.",
                            audience: "client" as Audience,
                            tone: "formal" as Tone,
                            channel: "email" as Channel,
                        },
                        {
                            title: "Delay Notice",
                            tags: ["delay", "update"],
                            message: "There has been a delay due to [reason]. New expected date: [date]. We apologize for any inconvenience.",
                            audience: "client" as Audience,
                            tone: "warm" as Tone,
                            channel: "email" as Channel,
                        },
                        {
                            title: "Feedback Request",
                            tags: ["feedback", "review"],
                            message: "Please review [item] and provide your feedback by [date]. Key areas to focus on: [areas].",
                            audience: "client" as Audience,
                            tone: "neutral" as Tone,
                            channel: "email" as Channel,
                        },
                        {
                            title: "Invoice Nudge",
                            tags: ["invoice", "payment"],
                            message: "Friendly reminder: Invoice #[number] for [amount] is due on [date]. Please process at your earliest convenience.",
                            audience: "client" as Audience,
                            tone: "warm" as Tone,
                            channel: "email" as Channel,
                        },
                        {
                            title: "Meeting Follow-up",
                            tags: ["meeting", "follow-up"],
                            message: "Following up on our meeting: [summary of discussion]. Action items: [list]. Next meeting: [date/time if applicable].",
                            audience: "internal" as Audience,
                            tone: "neutral" as Tone,
                            channel: "slack" as Channel,
                        },
                    ];

                    const templates = defaultTemplates.map((t) => ({
                        ...t,
                        id: generateId(),
                        createdAt: new Date().toISOString(),
                    }));

                    set({ templates });
                }
            },

            // UI state
            showHistory: false,
            toggleHistory: () => set((state) => ({ showHistory: !state.showHistory })),
            copiedVariant: null,
            setCopiedVariant: (copiedVariant) => set({ copiedVariant }),
        }),
        {
            name: "pronote-storage",
            partialize: (state) => ({
                history: state.history,
                templates: state.templates,
                options: state.options,
            }),
        }
    )
);
