import { NextRequest, NextResponse } from "next/server";
import { generateRewrite } from "@/lib/openai";
import type { RewriteRequest, RewriteResponse } from "@/types";
import { countWords } from "@/lib/utils";

// Simple in-memory rate limiting
const rateLimit = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_MAX = 20; // requests per minute
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute

function checkRateLimit(ip: string): boolean {
    const now = Date.now();
    const record = rateLimit.get(ip);

    if (!record || now > record.resetTime) {
        rateLimit.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
        return true;
    }

    if (record.count >= RATE_LIMIT_MAX) {
        return false;
    }

    record.count++;
    return true;
}

export async function POST(request: NextRequest) {
    try {
        // Rate limiting
        const ip = request.headers.get("x-forwarded-for") || "anonymous";
        if (!checkRateLimit(ip)) {
            return NextResponse.json(
                { error: "Rate limit exceeded. Please try again later." },
                { status: 429 }
            );
        }

        // Parse request body
        const body: RewriteRequest = await request.json();

        // Validate message
        const message = body.message?.trim();
        if (!message) {
            return NextResponse.json(
                { error: "Message is required" },
                { status: 400 }
            );
        }

        if (message.length < 5) {
            return NextResponse.json(
                { error: "Message must be at least 5 characters" },
                { status: 400 }
            );
        }

        // Check API key
        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json(
                { error: "OpenAI API key not configured" },
                { status: 500 }
            );
        }

        // Generate rewrite
        const result = await generateRewrite({
            message,
            audience: body.audience || "client",
            tone: body.tone || "neutral",
            channel: body.channel || "email",
            deadline: body.deadline,
            language: body.language,
        });

        // Prepare response
        const response: RewriteResponse = {
            variantA: result.variantA,
            variantB: result.variantB,
            variantC: result.variantC,
            meta: {
                wordCountA: countWords(result.variantA),
                assumptions: result.assumptions,
            },
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error("Rewrite API error:", error);

        const message = error instanceof Error ? error.message : "An unexpected error occurred";

        return NextResponse.json(
            { error: message },
            { status: 500 }
        );
    }
}
