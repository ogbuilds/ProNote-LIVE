// Audience types
export type Audience = "client" | "vendor" | "internal" | "prospect" | "colleague";

// Tone types
export type Tone = "formal" | "neutral" | "warm" | "urgent" | "apologetic";

// Channel types
export type Channel = "whatsapp" | "email" | "slack" | "linkedin" | "sms";

// User specific context
export interface UserProfile {
    role: string;
    industry: string;
    signature?: string;
    defaultGoals?: string;
}

// Rewrite request body
export interface RewriteRequest {
    message: string;
    audience?: Audience;
    tone?: Tone;
    channel?: Channel;
    deadline?: string; // ISO string
    language?: string;
    userProfile?: UserProfile;
}

// Rewrite response
export interface RewriteResponse {
    variantA: string;
    variantB: string;
    variantC: string;
    meta: {
        wordCountA: number;
        assumptions?: string;
    };
}

// Template for saved messages
export interface Template {
    id: string;
    title: string;
    tags: string[];
    message: string;
    audience?: Audience;
    tone?: Tone;
    channel?: Channel;
    createdAt: string;
}

// History item
export interface HistoryItem {
    id: string;
    input: RewriteRequest;
    output: RewriteResponse;
    createdAt: string;
}

// App options state
export interface AppOptions {
    audience: Audience;
    tone: Tone;
    channel: Channel;
    deadline: string | null;
    language: string;
}

// Quick insert options
export const QUICK_INSERTS = [
    { label: "[link]", value: "[link]" },
    { label: "[file attached]", value: "[file attached]" },
    { label: "Please confirm by {date}", value: "Please confirm by " },
] as const;

// Default templates to seed
export const DEFAULT_TEMPLATES: Omit<Template, "id" | "createdAt">[] = [
    {
        title: "Project Update",
        tags: ["status", "progress"],
        message: "Update on the project: [describe progress]. Next steps: [action items]. Expected completion: [date].",
        audience: "client",
        tone: "neutral",
        channel: "email",
    },
    {
        title: "Handoff/Delivery",
        tags: ["delivery", "handoff"],
        message: "Delivery is complete. [Describe what was delivered]. Please review and confirm receipt.",
        audience: "client",
        tone: "formal",
        channel: "email",
    },
    {
        title: "Delay Notice",
        tags: ["delay", "update"],
        message: "There has been a delay due to [reason]. New expected date: [date]. We apologize for any inconvenience.",
        audience: "client",
        tone: "warm",
        channel: "email",
    },
    {
        title: "Feedback Request",
        tags: ["feedback", "review"],
        message: "Please review [item] and provide your feedback by [date]. Key areas to focus on: [areas].",
        audience: "client",
        tone: "neutral",
        channel: "email",
    },
    {
        title: "Invoice Nudge",
        tags: ["invoice", "payment"],
        message: "Friendly reminder: Invoice #[number] for [amount] is due on [date]. Please process at your earliest convenience.",
        audience: "client",
        tone: "warm",
        channel: "email",
    },
    {
        title: "Meeting Follow-up",
        tags: ["meeting", "follow-up"],
        message: "Following up on our meeting: [summary of discussion]. Action items: [list]. Next meeting: [date/time if applicable].",
        audience: "internal",
        tone: "neutral",
        channel: "slack",
    },
];
