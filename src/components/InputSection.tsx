"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/stores/app-store";
import { useRewrite } from "@/hooks/useRewrite";
import { cn, getModifierKey } from "@/lib/utils";
import type { Audience, Tone, Channel } from "@/types";
import { Sparkles, MessageSquare, Target, Clock, Zap } from "lucide-react";

const AUDIENCES: { value: Audience; label: string }[] = [
    { value: "client", label: "Client" },
    { value: "prospect", label: "Prospect" },
    { value: "vendor", label: "Vendor" },
    { value: "colleague", label: "Colleague" },
    { value: "internal", label: "Internal Team" },
];

const TONES: { value: Tone; label: string }[] = [
    { value: "formal", label: "Formal" },
    { value: "neutral", label: "Neutral" },
    { value: "warm", label: "Warm" },
    { value: "urgent", label: "Urgent" },
    { value: "apologetic", label: "Apologetic" },
];

const CHANNELS: { value: Channel; label: string }[] = [
    { value: "email", label: "Email" },
    { value: "whatsapp", label: "WhatsApp" },
    { value: "slack", label: "Slack" },
    { value: "linkedin", label: "LinkedIn" },
    { value: "sms", label: "SMS" },
];

const QUICK_INSERTS = [
    { label: "Link", value: "[link]" },
    { label: "File", value: "[file attached]" },
    { label: "Confirm by...", value: "Please confirm by " },
];

export function InputSection() {
    const {
        message,
        setMessage,
        options,
        setAudience,
        setTone,
        setChannel,
        setDeadline,
        isLoading,
        error,
    } = useAppStore();

    const { generate } = useRewrite();
    const [modKey, setModKey] = useState<string | null>(null);

    useEffect(() => {
        setModKey(getModifierKey());
    }, []);

    const handleQuickInsert = (value: string) => {
        setMessage(message + value);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        generate();
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-8 text-slate-900 border-slate-200">
            {/* Main Area */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <label htmlFor="message" className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                        Source Message
                    </label>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        {message.length} Characters
                    </span>
                </div>

                <div className="relative group">
                    <textarea
                        id="message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Paste your raw, informal, or rough notes here..."
                        className="w-full min-h-[180px] bg-slate-50 border border-slate-200 rounded-2xl p-6 text-sm leading-relaxed font-medium focus:ring-4 focus:ring-slate-100 transition-all placeholder:text-slate-400 outline-none dark:bg-slate-900 dark:border-slate-800 dark:focus:ring-slate-800/50"
                        aria-describedby="message-hint"
                    />
                    <div className="absolute top-4 right-4 opacity-0 group-focus-within:opacity-100 transition-all duration-300 pointer-events-none">
                        <div className="flex items-center gap-1.5 bg-slate-900 text-white px-2 py-1 rounded-lg text-[10px] font-bold shadow-lg dark:bg-white dark:text-slate-900">
                            <Sparkles className="w-3 h-3" />
                            <span>AI ENABLED</span>
                        </div>
                    </div>
                </div>

                {/* Quick Action Pills */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-2">Inserts</span>
                    {QUICK_INSERTS.map((insert) => (
                        <button
                            key={insert.value}
                            type="button"
                            onClick={() => handleQuickInsert(insert.value)}
                            className="px-3 py-1.5 text-xs font-bold bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white"
                        >
                            +{insert.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="h-px bg-slate-100 w-full dark:bg-slate-800" />

            {/* Controls Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                {/* Options Group 1 */}
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Target className="w-3 h-3" />
                            Audience context
                        </label>
                        <select
                            value={options.audience}
                            onChange={(e) => setAudience(e.target.value as Audience)}
                            className="input-dashboard w-full appearance-none cursor-pointer hover:border-slate-300 transition-colors"
                        >
                            {AUDIENCES.map((a) => (
                                <option key={a.value} value={a.value}>
                                    {a.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Zap className="w-3 h-3" />
                            Desired Tone
                        </label>
                        <select
                            value={options.tone}
                            onChange={(e) => setTone(e.target.value as Tone)}
                            className="input-dashboard w-full appearance-none cursor-pointer hover:border-slate-300 transition-colors"
                        >
                            {TONES.map((t) => (
                                <option key={t.value} value={t.value}>
                                    {t.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Options Group 2 */}
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <MessageSquare className="w-3 h-3" />
                            Primary Channel
                        </label>
                        <select
                            value={options.channel}
                            onChange={(e) => setChannel(e.target.value as Channel)}
                            className="input-dashboard w-full appearance-none cursor-pointer hover:border-slate-300 transition-colors"
                        >
                            {CHANNELS.map((c) => (
                                <option key={c.value} value={c.value}>
                                    {c.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Clock className="w-3 h-3" />
                            Deadline target
                        </label>
                        <div className="relative">
                            <input
                                type="datetime-local"
                                value={options.deadline || ""}
                                onChange={(e) => setDeadline(e.target.value || null)}
                                className="input-dashboard w-full pr-10 hover:border-slate-300 transition-colors [color-scheme:light] dark:[color-scheme:dark]"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Bar */}
            <div className="pt-4">
                {error && (
                    <div role="alert" className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold animate-shake dark:bg-rose-950/30 dark:border-rose-900/50 dark:text-rose-400">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isLoading || message.trim().length < 5}
                    className={cn(
                        "w-full h-14 bg-slate-900 border border-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all hover:bg-black active:scale-[0.98] disabled:opacity-30 disabled:pointer-events-none dark:bg-white dark:text-slate-900 dark:border-white",
                        isLoading && "animate-pulse"
                    )}
                >
                    {isLoading ? (
                        <div className="flex items-center gap-3">
                            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin dark:border-slate-900/20 dark:border-t-slate-900" />
                            <span className="uppercase tracking-widest text-xs">Transforming...</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Sparkles className="w-4 h-4" />
                            <span className="uppercase tracking-widest text-xs">Rewrite Message</span>
                            <span className="text-[10px] font-mono opacity-50 px-2 py-0.5 bg-white/10 rounded-lg dark:bg-slate-900/10">
                                {modKey === "Cmd" ? "⌘" : "Ctrl"} + ⏎
                            </span>
                        </div>
                    )}
                </button>
            </div>
        </form>
    );
}
