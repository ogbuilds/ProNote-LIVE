import OpenAI from "openai";
import type { Audience, Tone, Channel, UserProfile } from "@/types";

// Lazy initialization of OpenAI client
let openai: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
    if (!openai) {
        openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
    }
    return openai;
}

interface GenerateParams {
    message: string;
    audience: Audience;
    tone: Tone;
    channel: Channel;
    deadline?: string;
    language?: string;
    userProfile?: UserProfile;
}

interface GenerateResult {
    variantA: string;
    variantB: string;
    variantC: string;
    assumptions?: string;
}

/**
 * Build system prompt based on parameters
 */
function buildSystemPrompt(params: GenerateParams): string {
    const { audience, tone, channel, deadline, language, userProfile } = params;

    let toneDesc = "";
    switch (tone) {
        case "formal":
            toneDesc = "formal and professional";
            break;
        case "warm":
            toneDesc = "warm and friendly while remaining professional";
            break;
        case "urgent":
            toneDesc = "urgent and direct, emphasizing immediate action";
            break;
        case "apologetic":
            toneDesc = "apologetic and empathetic, acknowledging the issue clearly";
            break;
        default:
            toneDesc = "neutral and balanced";
    }

    let audienceDesc = "";
    switch (audience) {
        case "client":
            audienceDesc = "an external client (high value, professional)";
            break;
        case "vendor":
            audienceDesc = "a vendor or supplier (clear requirements, professional)";
            break;
        case "prospect":
            audienceDesc = "a potential customer or lead (persuasive, professional)";
            break;
        case "colleague":
            audienceDesc = "a colleague or peer (colloquial but professional)";
            break;
        default:
            audienceDesc = "internal team members";
    }

    let channelDesc = "";
    switch (channel) {
        case "whatsapp":
            channelDesc = "WhatsApp (concise, friendly professional, no signature, include line breaks where helpful)";
            break;
        case "slack":
            channelDesc = "Slack (action-first, concise, use threads if needed)";
            break;
        case "linkedin":
            channelDesc = "LinkedIn Message (professional networking tone, clear value proposition)";
            break;
        case "sms":
            channelDesc = "SMS (ultra-concise, important information only)";
            break;
        default:
            channelDesc = "Email (professional structure, can include a subject line suggestion)";
    }

    const contextStr = userProfile
        ? `User Context: The user is a ${userProfile.role} in the ${userProfile.industry} industry. Their goals are: ${userProfile.defaultGoals || "Professional communication"}.`
        : "";

    const deadlineInstr = deadline
        ? `Include this deadline precisely: ${deadline}.`
        : "If no deadline is specified, suggest a reasonable timeframe if appropriate.";

    const languageInstr = language && language !== "en"
        ? `Respond in ${language}. Ensure the professional tone is preserved in that language.`
        : "Use English unless specified otherwise.";

    return `You are ProNote Intelligence, a world-class professional communication architect. Your mission is to transform raw, informal, or rough user input into three distinct, high-impact, and "Ready-to-Send" business messages.

${contextStr}

STRICT ARCHITECTURAL RULES:
1. "READY-TO-SEND" SUPREMACY: The output must be usable IMMEDIATELY. Remove all meta-talk, fluff, and unnecessary preambles.
2. PLACEHOLDER ELIMINATION: Do NOT use brackets like [Name] or [Date] if the information is missing. Instead, use intelligent context or remove the need for the bracket entirely. 
   - Poor: "Hi [Client], I'm [Role]..."
   - Pro: "Hi there, I'm reaching out from the ${userProfile?.industry || "team"}..."
3. TONE ARCHITECTURE: 
   - Tone: ${toneDesc}.
   - Audience: ${audienceDesc}.
   - Channel: ${channelDesc}.
4. ACTION ORIENTATION: Every variant MUST conclude with exactly ONE clear, time-boxed next step.
5. NO REPETITION: Each variant (A, B, C) must use significantly different sentence structures.
6. ${deadlineInstr}
7. ${languageInstr}

OUTPUT FORMAT (Return ONLY this structure):

A) [Executive Architecture: Concise, high-authority paragraph (max 60 words). Follow with "Next: [Immediate Action]"]

B) [Structured Action: A powerful opening statement followed by:
• [Primary Requirement/Action]
• [Follow-up/Deadline Step]]

C) [The Quick Tap: 1-2 punchy, high-impact sentences for rapid response. CTA must be embedded.]

Signature Policy: ${userProfile?.signature ? `Sign off as ${userProfile.signature} if appropriate for the channel.` : "Do not include any sign-offs or names unless specifically requested."}
`;
}

/**
 * Parse the AI response into variants
 */
function parseResponse(content: string): GenerateResult {
    const lines = content.trim().split("\n");
    let variantA = "";
    let variantB = "";
    let variantC = "";
    let currentVariant = "";

    for (const line of lines) {
        const trimmed = line.trim();

        if (trimmed.startsWith("A)")) {
            currentVariant = "A";
            variantA = trimmed.replace(/^A\)\s*/, "");
        } else if (trimmed.startsWith("B)")) {
            currentVariant = "B";
            variantB = trimmed.replace(/^B\)\s*/, "");
        } else if (trimmed.startsWith("C)")) {
            currentVariant = "C";
            variantC = trimmed.replace(/^C\)\s*/, "");
        } else if (trimmed) {
            switch (currentVariant) {
                case "A":
                    variantA += "\n" + trimmed;
                    break;
                case "B":
                    variantB += "\n" + trimmed;
                    break;
                case "C":
                    variantC += "\n" + trimmed;
                    break;
            }
        }
    }

    return {
        variantA: variantA.trim(),
        variantB: variantB.trim(),
        variantC: variantC.trim(),
    };
}

/**
 * Generate rewritten variants using OpenAI
 */
export async function generateRewrite(params: GenerateParams): Promise<GenerateResult> {
    const systemPrompt = buildSystemPrompt(params);
    const client = getOpenAIClient();

    const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: params.message },
        ],
        temperature: 0.7,
        max_tokens: 1000,
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
        throw new Error("No response from AI");
    }

    return parseResponse(content);
}
