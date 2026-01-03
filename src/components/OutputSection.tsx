"use client";

import { useCallback, useState, useEffect } from "react";
import { useAppStore } from "@/stores/app-store";
import { copyToClipboard, countWords, cn, getModifierKey } from "@/lib/utils";
import { Copy, Check, Share2, FileText, Layout, Zap, ArrowRight } from "lucide-react";

interface VariantCardProps {
    label: string;
    variant: "A" | "B" | "C";
    content: string;
    className?: string;
}

function VariantCard({ label, variant, content, className }: VariantCardProps) {
    const { copiedVariant, setCopiedVariant } = useAppStore();
    const isCopied = copiedVariant === variant;

    const handleCopy = useCallback(async () => {
        const success = await copyToClipboard(content);
        if (success) {
            setCopiedVariant(variant);
            setTimeout(() => setCopiedVariant(null), 2000);
        }
    }, [content, variant, setCopiedVariant]);

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    text: content,
                    title: `ProNote - ${label}`
                });
            } catch (err) {
                console.error("Error sharing:", err);
            }
        } else {
            handleCopy();
        }
    };

    const wordCount = countWords(content);

    return (
        <div className={cn("card-professional group relative flex flex-col h-full bg-white dark:bg-slate-950", className)}>
            {/* Header / Info Bar */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold border",
                        variant === "A" ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-900 border-slate-200 dark:bg-slate-900 dark:border-slate-800 dark:text-white"
                    )}>
                        {variant}
                    </div>
                    <div>
                        <span className="text-xs font-bold text-slate-900 block dark:text-white">{label}</span>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{wordCount} Words</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={handleShare}
                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-50 text-slate-400 hover:text-slate-900 transition-all dark:hover:bg-slate-900"
                        title="Share Variant"
                    >
                        <Share2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={handleCopy}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border",
                            isCopied
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50"
                                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white"
                        )}
                    >
                        {isCopied ? (
                            <><Check className="w-3 h-3" /> Copied</>
                        ) : (
                            <><Copy className="w-3 h-3" /> Copy</>
                        )}
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 relative">
                <blockquote className="text-slate-700 text-sm leading-relaxed font-medium transition-colors group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-slate-200 whitespace-pre-wrap">
                    {content.split('\n').map((line, i) => (
                        <p key={i} className={cn(
                            line.startsWith('Next:') ? "mt-4 pt-4 border-t border-slate-50 text-slate-900 font-bold dark:border-slate-800 dark:text-white" :
                                line.startsWith('•') ? "mt-2 flex items-start gap-2 text-slate-500 font-semibold" : "mb-2"
                        )}>
                            {line.startsWith('•') && <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />}
                            {line}
                        </p>
                    ))}
                </blockquote>
            </div>

            {/* Decoration */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-10 transition-opacity">
                <ArrowRight className="w-12 h-12 -rotate-45 text-slate-200" />
            </div>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="h-full flex flex-col items-center justify-center text-center p-16 card-professional border-dashed border-slate-300 bg-slate-50/50 dark:bg-transparent dark:border-slate-800">
            <div className="relative mb-8">
                <div className="absolute inset-0 bg-slate-900/5 blur-3xl rounded-full scale-150" />
                <div className="w-24 h-24 rounded-3xl bg-white border border-slate-200 shadow-dashboard flex items-center justify-center relative dark:bg-slate-900 dark:border-slate-800">
                    <Zap className="w-10 h-10 text-slate-400" />
                </div>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 dark:text-white">Awaiting Transformation</h3>
            <p className="text-sm text-slate-500 max-w-sm leading-relaxed font-medium">
                Your rough drafts will appear here as professional, ready-to-send assets after rewriting.
            </p>
        </div>
    );
}

function LoadingSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((i) => (
                <div key={i} className="card-professional h-64 space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 bg-slate-100 rounded-lg dark:bg-slate-900" />
                            <div className="h-4 w-24 bg-slate-100 rounded dark:bg-slate-900" />
                        </div>
                        <div className="h-8 w-16 bg-slate-100 rounded-lg dark:bg-slate-900" />
                    </div>
                    <div className="space-y-3 pt-4">
                        <div className="h-3 w-full bg-slate-100 rounded dark:bg-slate-900" />
                        <div className="h-3 w-5/6 bg-slate-100 rounded dark:bg-slate-900" />
                        <div className="h-3 w-4/6 bg-slate-100 rounded dark:bg-slate-900" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function OutputSection() {
    const { output, isLoading } = useAppStore();

    if (isLoading) {
        return <LoadingSkeleton />;
    }

    if (!output) {
        return <EmptyState />;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <VariantCard
                label="Executive Style"
                variant="A"
                content={output.variantA}
            />
            <VariantCard
                label="Direct & Actionable"
                variant="B"
                content={output.variantB}
            />
            <VariantCard
                label="Quick Intelligence"
                variant="C"
                content={output.variantC}
            />
        </div>
    );
}
