"use client";

import { useMutation } from "@tanstack/react-query";
import type { RewriteRequest, RewriteResponse } from "@/types";
import { useAppStore } from "@/stores/app-store";
import { useDbSync } from "@/hooks/useDbSync";

async function rewriteMessage(request: RewriteRequest): Promise<RewriteResponse> {
    const response = await fetch("/api/rewrite", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to rewrite message");
    }

    return response.json();
}

export function useRewrite() {
    const { setOutput, setIsLoading, setError, options, message } =
        useAppStore();
    const { saveToHistory } = useDbSync();

    const mutation = useMutation({
        mutationFn: rewriteMessage,
        onMutate: () => {
            setIsLoading(true);
            setError(null);
        },
        onSuccess: (data) => {
            setOutput(data);
            saveToHistory({
                message,
                ...options,
                deadline: options.deadline || undefined
            }, data);
        },
        onError: (error: Error) => {
            setError(error.message);
        },
        onSettled: () => {
            setIsLoading(false);
        },
    });

    const generate = () => {
        if (!message.trim() || message.trim().length < 5) {
            setError("Message must be at least 5 characters");
            return;
        }

        mutation.mutate({
            message: message.trim(),
            audience: options.audience,
            tone: options.tone,
            channel: options.channel,
            deadline: options.deadline || undefined,
            language: options.language,
        });
    };

    return {
        generate,
        isLoading: mutation.isPending,
        error: mutation.error,
    };
}
