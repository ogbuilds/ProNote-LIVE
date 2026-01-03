"use client";

import { useEffect, useCallback } from "react";
import { useAppStore } from "@/stores/app-store";
import { copyToClipboard, isMac } from "@/lib/utils";

interface KeyboardShortcutsOptions {
    onGenerate: () => void;
}

export function useKeyboardShortcuts({ onGenerate }: KeyboardShortcutsOptions) {
    const { output, setCopiedVariant } = useAppStore();

    const handleCopyVariantA = useCallback(async () => {
        if (output?.variantA) {
            const success = await copyToClipboard(output.variantA);
            if (success) {
                setCopiedVariant("A");
                setTimeout(() => setCopiedVariant(null), 2000);
            }
        }
    }, [output, setCopiedVariant]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const modKey = isMac() ? e.metaKey : e.ctrlKey;

            // Cmd/Ctrl + Enter = Generate
            if (modKey && e.key === "Enter") {
                e.preventDefault();
                onGenerate();
                return;
            }

            // Cmd/Ctrl + Shift + C = Copy Variant A
            if (modKey && e.shiftKey && e.key === "C") {
                e.preventDefault();
                handleCopyVariantA();
                return;
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onGenerate, handleCopyVariantA]);

    return { handleCopyVariantA };
}
